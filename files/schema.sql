-- ================================================
-- قاعدة بيانات موقع العقارات
-- ================================================

CREATE DATABASE IF NOT EXISTS real_estate_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE real_estate_db;

-- ------------------------------------------------
-- جدول العقارات
-- ------------------------------------------------
CREATE TABLE properties (
  id          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  title       VARCHAR(200)    NOT NULL,
  price       DECIMAL(15, 2)  NOT NULL,
  location    VARCHAR(200)    NOT NULL,
  type        ENUM('فيلا','شقة','دوبلكس','استوديو','منزل','أرض') NOT NULL,
  status      ENUM('للبيع','للإيجار')                              NOT NULL,
  beds        TINYINT UNSIGNED    NULL,
  baths       TINYINT UNSIGNED    NULL,
  area        SMALLINT UNSIGNED   NULL COMMENT 'المساحة بالمتر المربع',
  image_url   VARCHAR(500)        NULL,
  tag         VARCHAR(60)         NULL COMMENT 'شارة مميزة مثل: مسبح، بانورامي',
  description TEXT                NULL,
  created_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  INDEX idx_type   (type),
  INDEX idx_status (status),
  INDEX idx_price  (price)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------
-- بيانات تجريبية (9 عقارات)
-- ------------------------------------------------
INSERT INTO properties (title, price, location, type, status, beds, baths, area, image_url, tag, description) VALUES
('فيلا فاخرة في الرياض',      2800000, 'حي النرجس، الرياض',            'فيلا',     'للبيع',   5, 4, 450, 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=600&q=80', 'مميز',        'فيلا راقية بتشطيبات أوروبية وحديقة خاصة'),
('شقة حديثة وسط المدينة',      85000,   'وسط البلد، عمّان',             'شقة',      'للبيع',   3, 2, 140, 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&q=80', 'جديد',        'شقة بتصميم عصري في موقع استراتيجي'),
('دوبلكس إطلالة بحرية',        320000,  'الساحل الشمالي، الإسكندرية',   'دوبلكس',  'للبيع',   4, 3, 250, 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&q=80', 'إطلالة بحر', 'دوبلكس فاخر مع تراس يطل على البحر مباشرة'),
('استوديو للإيجار قرب الجامعة', 600,     'شارع الجامعة، بيروت',          'استوديو', 'للإيجار', 1, 1,  55, 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&q=80', NULL,          'استوديو مفروش ومرتب، مناسب للطلاب'),
('منزل عائلي مع حديقة',        420000,  'الشويفات، بيروت',              'منزل',    'للبيع',   4, 3, 320, 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=600&q=80', 'حديقة خاصة', 'منزل عائلي هادئ بحديقة غناء وموقف سيارات'),
('شقة تنفيذية مفروشة',         1200,    'الزمالك، القاهرة',             'شقة',      'للإيجار', 2, 2, 110, 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600&q=80', 'مفروشة',      'شقة تنفيذية بأثاث فاخر في قلب الزمالك'),
('قصر فاخر مع مسبح',           6500000, 'المعادي، القاهرة',             'فيلا',     'للبيع',   7, 6, 900, 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600&q=80', 'مسبح خاص',   'قصر بحديقة خاصة ومسبح ونظام أمني متكامل'),
('شقة بمنظر بانورامي',          3500,    'برج خليفة، دبي',               'شقة',      'للإيجار', 3, 2, 180, 'https://images.unsplash.com/photo-1555636222-cae831e670b3?w=600&q=80', 'بانورامي',    'إطلالة 360 درجة على أفق دبي وخور دبي'),
('أرض سكنية للاستثمار',         750000,  'السادس من أكتوبر، القاهرة',   'أرض',      'للبيع',   NULL, NULL, 600, 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600&q=80', 'استثمار', 'أرض مرخصة جاهزة للبناء في منطقة متنامية');
