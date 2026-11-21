export type SeasonName = 'WINTER' | 'SPRING' | 'SUMMER' | 'FALL';

export type SeasonStatusFilter = 'ALL' | 'ONGOING' | 'COMPLETED' | 'UPCOMING';

export interface SeasonInfo {
  name: SeasonName;
  label: string;
  icon: string;
  months: string;
}

export const SEASONS_METADATA: SeasonInfo[] = [
  { name: 'WINTER', label: 'Mùa Đông', icon: '❄️', months: 'Tháng 1 - 3' },
  { name: 'SPRING', label: 'Mùa Xuân', icon: '🌸', months: 'Tháng 4 - 6' },
  { name: 'SUMMER', label: 'Mùa Hạ', icon: '☀️', months: 'Tháng 7 - 9' },
  { name: 'FALL', label: 'Mùa Thu', icon: '🍂', months: 'Tháng 10 - 12' },
];

export const AVAILABLE_YEARS = [2026, 2025, 2024];
