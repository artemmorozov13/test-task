import type { Redemption } from '@entities/redemption';

export interface CreatePledgeItemDto {
  categoryId: string;
  catalogItemId?: string;
  name: string;
  characteristics: Record<string, unknown>;
  appraisedAmount: string;
}

export interface CreatePledgeDto {
  tariffId: string;
  clientId: string;
  createdDate?: string;
  items: CreatePledgeItemDto[];
}

export interface PledgeItem {
  id: string;
  category_id: string;
  category_code: string;
  category_name: string;
  name: string;
  characteristics_json: string;
  appraised_amount: string;
  catalog_item_id?: string;
}

export interface Pledge {
  id: string;
  client_id: string;
  tariff_id: string;
  created_date: string;
  base_period_end_date: string;
  principal_amount: string;
  status: 'active' | 'redeemed';
  items: PledgeItem[];
  consumer_full_name: string;
  consumer_phone: string;
  consumer_passport_number?: string;
  redemption?: Redemption;
}

export interface PledgeResponse {
  pledge: Pledge;
}

export interface PledgeListResponse {
  pledges: Pledge[];
}
