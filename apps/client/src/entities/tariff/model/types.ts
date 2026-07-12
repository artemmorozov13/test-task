export interface Tariff {
  id: string;
  name: string;
  base_period_days: number;
  base_interest_rate: string;
  overdue_period_days?: number;
  overdue_daily_interest_rate: string;
}

export interface TariffListResponse {
  tariffs: Tariff[];
}
