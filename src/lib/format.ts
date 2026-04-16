/** 金額を万円単位（小数第1位）または円単位でフォーマット */
export function formatYen(value: number): string {
  if (value >= 10_000) {
    const man = value / 10_000;
    // 整数の場合は小数なし、それ以外は小数第1位まで
    const formatted = Number.isInteger(Math.round(man * 10) / 10)
      ? Math.round(man).toLocaleString()
      : (Math.round(man * 10) / 10).toLocaleString(undefined, {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        });
    return `${formatted}万円`;
  }
  return `${value.toLocaleString()}円`;
}

/** 年額を1日あたりに換算してフォーマット */
export function formatDaily(annual: number): string {
  const daily = Math.round(annual / 365);
  return `${daily.toLocaleString()}円/日`;
}
