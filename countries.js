export const COUNTRIES = [
  { code: 'IN', name: 'India', currency: 'INR', symbol: '₹', locale: 'en-IN', decimals: 2 },
  { code: 'US', name: 'United States', currency: 'USD', symbol: '$', locale: 'en-US', decimals: 2 },
  { code: 'GB', name: 'United Kingdom', currency: 'GBP', symbol: '£', locale: 'en-GB', decimals: 2 },
  { code: 'EU', name: 'Eurozone (EU)', currency: 'EUR', symbol: '€', locale: 'en-IE', decimals: 2 },
  { code: 'JP', name: 'Japan', currency: 'JPY', symbol: '¥', locale: 'ja-JP', decimals: 0 },
  { code: 'CA', name: 'Canada', currency: 'CAD', symbol: 'CA$', locale: 'en-CA', decimals: 2 },
  { code: 'AU', name: 'Australia', currency: 'AUD', symbol: 'A$', locale: 'en-AU', decimals: 2 },
  { code: 'AE', name: 'United Arab Emirates', currency: 'AED', symbol: 'AED', locale: 'en-AE', decimals: 2 },
  { code: 'SG', name: 'Singapore', currency: 'SGD', symbol: 'S$', locale: 'en-SG', decimals: 2 },
];

const COUNTRY_MAP = new Map(COUNTRIES.map((c) => [c.code, c]));

export function getCountryByCode(code) {
  return COUNTRY_MAP.get(code) || null;
}
