CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS catalog_sections (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name varchar(120) NOT NULL,
  code varchar(40) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS catalog_item_categories (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  section_id uuid NOT NULL REFERENCES catalog_sections(id),
  parent_id uuid NULL REFERENCES catalog_item_categories(id),
  name varchar(120) NOT NULL,
  code varchar(40) NOT NULL UNIQUE,
  characteristics jsonb NOT NULL
);

CREATE TABLE IF NOT EXISTS catalog_items (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id uuid NOT NULL REFERENCES catalog_item_categories(id),
  name varchar(160) NOT NULL,
  characteristics jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_catalog_items_category_id ON catalog_items (category_id);
