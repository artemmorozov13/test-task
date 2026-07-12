export interface Consumer {
  id: string;
  full_name: string;
  phone: string;
  normalized_phone: string;
  passport_number?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateConsumerDto {
  fullName: string;
  phone: string;
  passportNumber?: string;
}

export interface UpdateConsumerDto extends CreateConsumerDto {
  id: string;
}

export interface ConsumerResponse {
  consumer: Consumer;
}

export interface ConsumerListResponse {
  consumers: Consumer[];
}
