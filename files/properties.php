<?php
// ================================================
// api/properties.php  — Real Estate API
// ================================================

// --- إعدادات قاعدة البيانات ---
define('DB_HOST', 'localhost');
define('DB_NAME', 'real_estate_db');
define('DB_USER', 'root');       // ← غيّر للمستخدم الصحيح
define('DB_PASS', '');           // ← غيّر لكلمة المرور الصحيحة
define('DB_CHARSET', 'utf8mb4');

// --- رؤوس HTTP ---
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');           // في الإنتاج: ضع دومينك بدل *
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// --- دالة مساعدة: إرجاع JSON وإنهاء التنفيذ ---
function respond(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

// --- الاتصال بقاعدة البيانات ---
try {
    $dsn = sprintf('mysql:host=%s;dbname=%s;charset=%s', DB_HOST, DB_NAME, DB_CHARSET);
    $pdo = new PDO($dsn, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);
} catch (PDOException $e) {
    respond(500, ['success' => false, 'message' => 'خطأ في الاتصال بقاعدة البيانات']);
}

// --- قراءة المعاملات من الـ URL ---
$type    = $_GET['type']    ?? null;   // فيلا | شقة | ...
$status  = $_GET['status']  ?? null;   // للبيع | للإيجار
$search  = $_GET['search']  ?? null;   // نص حر
$sort    = $_GET['sort']    ?? 'id';   // price_asc | price_desc | id
$page    = max(1, (int)($_GET['page']  ?? 1));
$limit   = min(50, max(1, (int)($_GET['limit'] ?? 12)));
$offset  = ($page - 1) * $limit;

// --- بناء الاستعلام بشكل آمن ---
$conditions = [];
$params     = [];

if ($type) {
    $conditions[] = 'type = :type';
    $params[':type'] = $type;
}
if ($status) {
    $conditions[] = 'status = :status';
    $params[':status'] = $status;
}
if ($search) {
    $conditions[] = '(title LIKE :search OR location LIKE :search)';
    $params[':search'] = '%' . $search . '%';
}

$where = $conditions ? 'WHERE ' . implode(' AND ', $conditions) : '';

$orderBy = match($sort) {
    'price_asc'  => 'price ASC',
    'price_desc' => 'price DESC',
    default      => 'id ASC',
};

// --- عد الكل للـ pagination ---
$countSql  = "SELECT COUNT(*) FROM properties $where";
$countStmt = $pdo->prepare($countSql);
$countStmt->execute($params);
$total = (int) $countStmt->fetchColumn();

// --- جلب البيانات ---
$sql  = "SELECT id, title, price, location, type, status,
                beds, baths, area, image_url, tag, description, created_at
         FROM properties
         $where
         ORDER BY $orderBy
         LIMIT :limit OFFSET :offset";

$stmt = $pdo->prepare($sql);
foreach ($params as $key => $val) {
    $stmt->bindValue($key, $val);
}
$stmt->bindValue(':limit',  $limit,  PDO::PARAM_INT);
$stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
$stmt->execute();
$properties = $stmt->fetchAll();

// --- تحويل الأنواع الرقمية ---
foreach ($properties as &$p) {
    $p['id']    = (int)   $p['id'];
    $p['price'] = (float) $p['price'];
    $p['beds']  = $p['beds']  !== null ? (int) $p['beds']  : null;
    $p['baths'] = $p['baths'] !== null ? (int) $p['baths'] : null;
    $p['area']  = $p['area']  !== null ? (int) $p['area']  : null;
}
unset($p);

// --- الرد النهائي ---
respond(200, [
    'success'    => true,
    'data'       => $properties,
    'pagination' => [
        'total'        => $total,
        'per_page'     => $limit,
        'current_page' => $page,
        'last_page'    => (int) ceil($total / $limit),
    ],
    'filters'    => [
        'type'   => $type,
        'status' => $status,
        'search' => $search,
        'sort'   => $sort,
    ],
]);
