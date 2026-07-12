CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS consumers (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name varchar(240) NOT NULL,
  phone varchar(40) NOT NULL,
  normalized_phone varchar(20) NOT NULL UNIQUE,
  passport_number varchar(40) NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_consumers_full_name ON consumers (full_name);
