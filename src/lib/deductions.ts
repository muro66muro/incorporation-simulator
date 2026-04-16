/** 給与所得控除（所得税法28条の速算表） */
export function calcEmploymentDeduction(grossIncome: number): number {
  if (grossIncome <= 1_625_000) return 550_000;
  if (grossIncome <= 1_800_000) return grossIncome * 0.4 - 100_000;
  if (grossIncome <= 3_600_000) return grossIncome * 0.3 + 80_000;
  if (grossIncome <= 6_600_000) return grossIncome * 0.2 + 440_000;
  if (grossIncome <= 8_500_000) return grossIncome * 0.1 + 1_100_000;
  return 1_950_000;
}

/** 基礎控除（合計所得金額に応じて逓減） */
export function calcBasicDeduction(totalIncome: number): number {
  if (totalIncome <= 24_000_000) return 480_000;
  if (totalIncome <= 24_500_000) return 320_000;
  if (totalIncome <= 25_000_000) return 160_000;
  return 0;
}
