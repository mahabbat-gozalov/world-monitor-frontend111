export interface ExchangeRate {
  id: number;
  domain_id: number;
  source_id: number;
  date: string;
  base_currency: string;
  quote_currency: string;
  rate: number;
  content_hash: string;
  updated_at: string;
}

export interface ExchangeRateInput {
  Date: string;
  Base: string;
  Quote: string;
  Rate: number;
}

export interface ArchivedExchangeRatesResponse {
  data: ExchangeRate[];
  page: number;
  limit: number;
  total_records: number;
  total_pages: number;
}

export interface SuccessResponse {
  message: string;
}

export interface ExchangeRateStats {
  total_records: number;
  base_currencies: number;
  quote_currencies: number;
}

export interface ArchiveRatesParams {
  base?: string;
  quote?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}
