<?php
// ================================================
// api/properties.php  — Real Estate API
// ================================================

<?php
// --- إعدادات قاعدة البيانات (مطابقة لملف docker-compose) ---
define('DB_HOST', 'db');
define('DB_NAME', 'real_estate_db');
define('DB_USER', 'root');
define('DB_PASS', 'password');
define('DB_CHARSET', 'utf8mb4');

// --- رؤوس HTTP ---
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

function respond(int $status, array $body): void {
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

// --- الاتصال بقاعدة البيانات ---
try {
    $dsn = sprintf('mysql:host=%s;port=3306;dbname=%s;charset=%s', DB_HOST, DB_NAME, DB_CHARSET);
    $pdo = new PDO($dsn, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
} catch (PDOException $e) {
    // تم تعديل الرسالة هنا لتخبرك بالسبب الحقيقي للخطأ (مؤقتاً للفحص)
    respond(500, [
        'success' => false, 
        'message' => 'خطأ اتصال: ' . $e->getMessage()
    ]);
}

// --- جلب البيانات من جدول properties ---
try {
    $sql = "SELECT * FROM properties LIMIT 10";
    $stmt = $pdo->query($sql);
    $properties = $stmt->fetchAll();

    respond(200, [
        'success' => true,
        'data' => $properties
    ]);
} catch (PDOException $e) {
    respond(500, ['success' => false, 'message' => 'خطأ في جلب البيانات: ' . $e->getMessage()]);
}