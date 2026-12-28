export const CURRENCY_COUNTRY_MAP: Record<string, string> = {
  USD: 'us',
  EUR: 'eu',
  GBP: 'gb',
  JPY: 'jp',
  AZN: 'az',
  TRY: 'tr',
  RUB: 'ru',
  CHF: 'ch',
  CAD: 'ca',
  AUD: 'au',
  NZD: 'nz',
  CNY: 'cn',
  INR: 'in',
  KRW: 'kr',
  BRL: 'br',
  MXN: 'mx',
  SGD: 'sg',
  HKD: 'hk',
  SEK: 'se',
  NOK: 'no',
  DKK: 'dk',
  PLN: 'pl',
  CZK: 'cz',
  HUF: 'hu',
  UAH: 'ua',
  AED: 'ae',
  SAR: 'sa',
  AFN: 'af',
  AMD: 'am',
  GEL: 'ge',
  KZT: 'kz',
  PKR: 'pk',
  THB: 'th',
  IDR: 'id',
  MYR: 'my',
  PHP: 'ph',
  VND: 'vn',
  ZAR: 'za',
  EGP: 'eg',
  ILS: 'il',
};

export const CONVERTER_CURRENCIES = [
  'USD',
  'EUR',
  'GBP',
  'AZN',
  'JPY',
  'TRY',
  'RUB',
  'CHF',
  'CAD',
  'AUD',
  'NZD',
  'CNY',
  'INR',
  'KRW',
  'BRL',
  'MXN',
  'SGD',
  'HKD',
  'SEK',
  'NOK',
  'DKK',
  'PLN',
  'CZK',
  'HUF',
  'UAH',
  'AED',
  'SAR',
  'AFN',
  'AMD',
  'GEL',
  'KZT',
  'PKR',
  'THB',
  'IDR',
  'MYR',
  'PHP',
  'VND',
  'ZAR',
  'EGP',
  'ILS',
] as const;

export const ECONOMY_BASE_OPTIONS = ['USD', 'EUR', 'GBP', 'AZN', 'JPY'] as const;

const CURRENCY_FLAG_EMOJI_MAP: Record<string, string> = {
  EUR: '🇪🇺',
};

export function getCurrencyFlagUrl(currency: string): string {
  const cc = CURRENCY_COUNTRY_MAP[currency.toUpperCase()];
  if (!cc) return '';
  return `https://flagcdn.com/w40/${cc}.png`;
}

export function getCurrencyFlagEmoji(currency: string): string {
  const upper = currency.toUpperCase();
  if (CURRENCY_FLAG_EMOJI_MAP[upper]) {
    return CURRENCY_FLAG_EMOJI_MAP[upper];
  }
  const cc = CURRENCY_COUNTRY_MAP[upper];
  if (!cc) return '';
  return String.fromCodePoint(
    ...[...cc.toUpperCase()].map((char) => 127397 + char.charCodeAt(0)),
  );
}
