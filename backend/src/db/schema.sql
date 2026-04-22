CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS assets (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      TEXT NOT NULL DEFAULT 'demo_user',
  filename     TEXT NOT NULL,
  original_path TEXT NOT NULL,
  protected_path TEXT,
  phash        TEXT NOT NULL,
  watermark    TEXT NOT NULL,
  file_type    TEXT DEFAULT 'image',
  uploaded_at  TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS detections (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  query_image_path  TEXT NOT NULL,
  matched_asset_id  UUID REFERENCES assets(id),
  confidence_score  FLOAT,
  watermark_found   TEXT,
  hamming_distance  INT,
  status           TEXT DEFAULT 'pending',
  detected_at       TIMESTAMP DEFAULT NOW()
);

-- Seed data
INSERT INTO assets (id, user_id, filename, original_path, protected_path, phash, watermark, file_type)
SELECT 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'demo_user', 'demo1.jpg', '/originals/demo1.jpg', '/protected/demo1.jpg', '0000000000000000', 'USER:demo_user|ASSET:a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11|2023-01-01', 'image'
WHERE NOT EXISTS (SELECT 1 FROM assets WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11');

INSERT INTO assets (id, user_id, filename, original_path, protected_path, phash, watermark, file_type)
SELECT 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'demo_user', 'demo2.jpg', '/originals/demo2.jpg', '/protected/demo2.jpg', 'ffffffffffffffff', 'USER:demo_user|ASSET:a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22|2023-01-02', 'image'
WHERE NOT EXISTS (SELECT 1 FROM assets WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22');

INSERT INTO assets (id, user_id, filename, original_path, protected_path, phash, watermark, file_type)
SELECT 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33', 'demo_user', 'video_demo.mp4', '/originals/video_demo.mp4', '/protected/video_demo.mp4', '1234567890abcdef', 'USER:demo_user|ASSET:a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33|2023-01-03', 'video'
WHERE NOT EXISTS (SELECT 1 FROM assets WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33');
