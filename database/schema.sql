-- ─────────────────────────────────────────────────────────────
--  Fable — Children Kindergarten (XAMPP / phpMyAdmin)
--  Import this file via phpMyAdmin → Import, or run:
--  "mysql -u root < database/schema.sql"
-- ─────────────────────────────────────────────────────────────

CREATE DATABASE IF NOT EXISTS fable_kindergarten
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE fable_kindergarten;

-- NOTE: this file is a *seed* — re-importing drops and recreates the demo tables.
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS contact_messages;
DROP TABLE IF EXISTS newsletter_subscribers;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS blog_posts;
DROP TABLE IF EXISTS page_content;
DROP TABLE IF EXISTS site_settings;

-- ── Products catalog ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  slug          VARCHAR(80)  NOT NULL UNIQUE,
  name_en       VARCHAR(160) NOT NULL,
  name_hi       VARCHAR(160) NOT NULL,
  description_en VARCHAR(255) NOT NULL,
  description_hi VARCHAR(255) NOT NULL,
  category      ENUM('play','learn','mealtime','wear') NOT NULL,
  price_inr     DECIMAL(10,2) NOT NULL,
  stock         INT NOT NULL DEFAULT 50,
  image         VARCHAR(255) NOT NULL,
  badge_en      VARCHAR(60) NULL,
  badge_hi      VARCHAR(60) NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO products (slug, name_en, name_hi, description_en, description_hi, category, price_inr, stock, image, badge_en, badge_hi) VALUES
('wooden-train-set',       'Wooden Train Set',                  'लकड़ी की ट्रेन सेट',                    'Chunky lacquered engines and wagons for little hands ages 2+.',        '2+ साल की छोटी हथेलियों के लिए रंगीन लकड़ी की ट्रेन और डिब्बे।',   'play',     1299, 40,  '/images/train.jpg',          'Weekend Favourite', 'वीकएंड फेवरेट'),
('colourful-building-blocks','Colourful Building Blocks — 150 pc','रंग-बिरंगे बिल्डिंग ब्लॉक्स — 150 पीस',  'A big tub of creative construction — towers, houses, zoos and more.',  'रचनात्मकता का बड़ा टब — टॉवर, घर, चिड़ियाघर और बहुत कुछ बनाएं।',    'play',      899, 60,  '/images/product-blocks.jpg', NULL, NULL),
('little-artist-paint-set', 'Little Artist Paint Set',           'छोटे चित्रकार का पेंट सेट',             'Washable tempera, fat brushes and thick paper — mess encouraged.',     'धुलने लायक टेम्परा, मोटे ब्रश और मोटा पेपर — गंदगी करना मना नहीं!','play',      749, 45,  '/images/product-paint.jpg',  NULL, NULL),
('story-literacy-bundle',   'Story & Literacy Bundle',           'कहानी और Literacy बंडल',                'Picture book, apple and ABC blocks — the perfect read-aloud gift.',    'चित्र-पुस्तक, सेब और ABC ब्लॉक्स — पढ़ने की आदत का परफेक्ट तोहफा।','learn',    1499, 25,  '/images/blocks-apple.jpg',   'Best Seller',       'बेस्ट सेलर'),
('montessori-toy-collection','Montessori Toy Collection',         'मोंटेसरी टॉय संग्रह',                   'Plush friends, wooden puzzles and stacking rings — open-ended play.',  'मुलायम दोस्त, लकड़ी की पहेलियां और स्टैकिंग रिंग — खेलते-खेलते सीखें।', 'learn', 599, 80,  '/images/hero-play.jpg',      NULL, NULL),
('fable-sipper-bottle',     'Fable Sipper Bottle — 350 ml',      'फेबल सिपर बोतल — 350 ml',               'Leak-proof, BPA-free and dishwasher safe — in forest green.',          'लीक-प्रूफ, BPA-मुक्त और डिशवॉशर सेफ — फारेस्ट ग्रीन में।',          'mealtime',  349, 120, '/images/product-bottle.jpg', NULL, NULL),
('fable-trail-backpack',    'Fable Trail Backpack',              'फेबल ट्रेल बैकपैक',                     'Canvas, leather-trim, fits a water bottle, tiffin and one secret rock.','कैनवस और लेदर ट्रिम — बोतल, टिफिन और एक छुपा हुआ पत्थर, सब समा जाए।','wear',   1799, 30,  '/images/product-backpack.jpg', 'New',             'नया'),
('crayon-splasher-set',     'Crayon Splasher Set',               'क्रेयॉन स्प्लैशर सेट',                  'Extra-fat triangular crayons in 24 happy, washable colours.',          '24 खुशमिजाज, धुलने वाले रंगों में एक्स्ट्रा-मोटे ट्राएंगुलर क्रेयॉन।','play',   649, 55,  '/images/hero-paint.jpg',     NULL, NULL);

-- ── Orders ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  order_number   VARCHAR(24) NOT NULL UNIQUE,
  customer_name  VARCHAR(160) NOT NULL,
  customer_phone VARCHAR(20)  NOT NULL,
  customer_address VARCHAR(255) NOT NULL,
  subtotal       DECIMAL(10,2) NOT NULL,
  delivery_fee   DECIMAL(10,2) NOT NULL DEFAULT 0,
  discount       DECIMAL(10,2) NOT NULL DEFAULT 0,
  total          DECIMAL(10,2) NOT NULL,
  coupon_code    VARCHAR(40) NULL,
  status         ENUM('placed','confirmed','ready','completed','cancelled') NOT NULL DEFAULT 'placed',
  admin_note     TEXT NULL,
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_created (created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_items (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  order_id      INT NOT NULL,
  product_id    INT NULL,
  product_name  VARCHAR(160) NOT NULL,
  unit_price    DECIMAL(10,2) NOT NULL,
  quantity      INT NOT NULL,
  line_total    DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_order   FOREIGN KEY (order_id)  REFERENCES orders(id)   ON DELETE CASCADE,
  CONSTRAINT fk_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ── Contact enquiries ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS contact_messages (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  name              VARCHAR(160) NOT NULL,
  email             VARCHAR(160) NOT NULL,
  phone             VARCHAR(40)  NULL,
  subject           VARCHAR(160) NOT NULL,
  class_interested  VARCHAR(80)  NULL,
  message           TEXT NOT NULL,
  status            ENUM('new','read','replied') NOT NULL DEFAULT 'new',
  created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── Newsletter ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  email       VARCHAR(160) NOT NULL UNIQUE,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- -- CMS page content (admin-edited copy) ------------------
CREATE TABLE IF NOT EXISTS page_content (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  page_key     VARCHAR(64) NOT NULL,
  section_key  VARCHAR(64) NOT NULL,
  locale       ENUM('en','hi') NOT NULL,
  content      LONGTEXT NOT NULL,
  updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_page_section_locale (page_key, section_key, locale)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -- Site settings (brand, contact, fees) ------------------
CREATE TABLE IF NOT EXISTS site_settings (
  setting_key  VARCHAR(64) PRIMARY KEY,
  value        LONGTEXT NOT NULL,
  updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -- Blog posts --------------------------------------------
CREATE TABLE IF NOT EXISTS blog_posts (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  slug        VARCHAR(120) NOT NULL UNIQUE,
  category    ENUM('News','Parenting Tips','Recipes') NOT NULL DEFAULT 'News',
  image       VARCHAR(255) NOT NULL,
  title_en    VARCHAR(220) NOT NULL,
  title_hi    VARCHAR(220) NOT NULL,
  excerpt_en  TEXT NOT NULL,
  excerpt_hi  TEXT NOT NULL,
  date_label  VARCHAR(60) NOT NULL DEFAULT '',
  read_time   VARCHAR(40) NOT NULL DEFAULT '4 min read',
  body_en     LONGTEXT NOT NULL,
  body_hi     LONGTEXT NOT NULL,
  published   TINYINT(1) NOT NULL DEFAULT 1,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
