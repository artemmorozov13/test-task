CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS pawn_tariffs (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name varchar(120) NOT NULL UNIQUE,
  base_period_days int NOT NULL CHECK (base_period_days > 0),
  base_interest_rate decimal(10, 6) NOT NULL CHECK (base_interest_rate >= 0),
  overdue_period_days int NULL CHECK (overdue_period_days IS NULL OR overdue_period_days > 0),
  overdue_daily_interest_rate decimal(10, 6) NOT NULL CHECK (overdue_daily_interest_rate >= 0)
);

CREATE TABLE IF NOT EXISTS pawn_pledges (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  consumer_id uuid NOT NULL,
  consumer_full_name varchar(240) NOT NULL,
  consumer_phone varchar(40) NOT NULL,
  consumer_passport_number varchar(40) NULL,
  tariff_id uuid NOT NULL REFERENCES pawn_tariffs(id),
  created_date date NOT NULL,
  base_period_end_date date NOT NULL,
  principal_amount decimal(14, 2) NOT NULL CHECK (principal_amount > 0),
  status varchar(20) NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_pawn_pledges_status CHECK (status IN ('active', 'redeemed'))
);

CREATE INDEX IF NOT EXISTS idx_pawn_pledges_consumer_status ON pawn_pledges (consumer_id, status);

CREATE TABLE IF NOT EXISTS pawn_pledge_items (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  pledge_id uuid NOT NULL REFERENCES pawn_pledges(id) ON DELETE CASCADE,
  catalog_item_id uuid NULL,
  category_id uuid NOT NULL,
  category_code varchar(40) NOT NULL,
  category_name varchar(120) NOT NULL,
  name varchar(160) NOT NULL,
  characteristics jsonb NOT NULL,
  appraised_amount decimal(14, 2) NOT NULL CHECK (appraised_amount > 0)
);

CREATE TABLE IF NOT EXISTS pawn_redemptions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  pledge_id uuid NOT NULL UNIQUE REFERENCES pawn_pledges(id),
  redemption_date date NOT NULL,
  principal_amount decimal(14, 2) NOT NULL,
  base_interest_amount decimal(14, 2) NOT NULL,
  overdue_interest_amount decimal(14, 2) NOT NULL,
  overdue_days int NOT NULL,
  total_amount decimal(14, 2) NOT NULL,
  tariff_snapshot jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
