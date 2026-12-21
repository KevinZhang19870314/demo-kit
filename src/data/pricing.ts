// 续费价格（可改）：金额单位元。months 是续费后会员卡延长的月数。
export const renewalPlans = {
  month: { label: '月卡', amount: '199.00', months: 1 },
  quarter: { label: '季卡', amount: '499.00', months: 3 },
  year: { label: '年卡', amount: '1799.00', months: 12 },
} as const

export type RenewalPlan = keyof typeof renewalPlans

export function isRenewalPlan(v: unknown): v is RenewalPlan {
  return typeof v === 'string' && Object.hasOwn(renewalPlans, v)
}

/** 从 base（YYYY-MM-DD）起加 n 个月；月底日期不存在时取当月最后一天 */
export function addMonths(base: string, n: number): string {
  const [y, m, d] = base.split('-').map(Number)
  const first = new Date(Date.UTC(y, m - 1 + n, 1))
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate()
  return new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), Math.min(d, last))).toISOString().slice(0, 10)
}
