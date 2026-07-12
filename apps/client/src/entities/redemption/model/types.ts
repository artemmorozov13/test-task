export interface RedemptionCalculation {
  pledge_id: string;
  redemption_date: string;
  principal_amount: string;
  base_interest_amount: string;
  overdue_interest_amount: string;
  total_interest_amount: string;
  overdue_days: number;
  total_amount: string;
}

export interface Redemption {
  id: string;
  pledge_id: string;
  redemption_date: string;
  principal_amount: string;
  base_interest_amount: string;
  overdue_interest_amount: string;
  total_interest_amount: string;
  overdue_days: number;
  total_amount: string;
  tariff_snapshot_json: string;
  created_at: string;
}

export interface RedemptionResponse {
  redemption: Redemption;
}

export interface RedemptionDateDto {
  redemptionDate?: string;
}
