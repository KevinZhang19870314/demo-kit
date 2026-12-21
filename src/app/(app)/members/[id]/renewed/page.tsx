// 支付完成后回到这里：先向支付服务商核对已付款，再给会员卡加期（同一笔订单只加一次）。
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { eq } from 'drizzle-orm'
import { CircleCheckIcon, CircleAlertIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { requireUser } from '@/kit/auth'
import { db } from '@/kit/db'
import { addMonths, isRenewalPlan, renewalPlans } from '@/data/pricing'
import { members, renewals } from '@/server/db/schema'
import { payment } from '@/server/integrations'

type Outcome = { ok: true, name: string, label: string, expiresAt: string, again: boolean } | { ok: false, reason: string }

async function settle(memberId: number, sessionId: string | undefined, planParam: string | undefined): Promise<Outcome> {
  if (!sessionId) return { ok: false, reason: '没有找到支付记录。' }
  const mock = sessionId.startsWith('mock_')
  if (mock !== (payment.mode() === 'mock')) return { ok: false, reason: '支付记录与当前收款方式不符。' }
  let plan = planParam
  if (!mock) {
    const r = await payment().getCheckout(sessionId)
    if (!r.paid) return { ok: false, reason: '支付还没有完成，会员卡没有变化。' }
    if (r.metadata.member_id !== String(memberId)) return { ok: false, reason: '这笔支付不属于当前会员。' }
    plan = r.metadata.plan
    if (isRenewalPlan(plan) && r.amountTotal !== Math.round(Number(renewalPlans[plan].amount) * 100)) return { ok: false, reason: '支付金额与续费价格不一致。' }
  }
  if (!isRenewalPlan(plan)) return { ok: false, reason: '续费类型无效。' }
  const item = renewalPlans[plan]
  const d = await db()
  return d.transaction(async (tx) => {
    const [m] = await tx.select().from(members).where(eq(members.id, memberId)).for('update')
    if (!m) return { ok: false as const, reason: '会员不存在。' }
    const inserted = await tx.insert(renewals).values({ memberId, plan, amount: item.amount, sessionId }).onConflictDoNothing().returning({ id: renewals.id })
    if (!inserted.length) return { ok: true as const, name: m.name, label: item.label, expiresAt: m.expiresAt, again: true }
    // 没过期从原到期日接着算，已过期从今天算（按北京时间）
    const today = new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10)
    const expiresAt = addMonths(m.expiresAt > today ? m.expiresAt : today, item.months)
    await tx.update(members).set({ expiresAt, updatedAt: new Date() }).where(eq(members.id, memberId))
    return { ok: true as const, name: m.name, label: item.label, expiresAt, again: false }
  })
}

export default async function RenewedPage({ params, searchParams }: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ session_id?: string, plan?: string }>
}) {
  await requireUser()
  const memberId = Number((await params).id)
  if (!Number.isInteger(memberId)) notFound()
  const { session_id, plan } = await searchParams
  const r = await settle(memberId, session_id, plan).catch(e => ({ ok: false as const, reason: e instanceof Error ? e.message : '核对支付失败。' }))
  return (
    <div className="flex justify-center">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {r.ok ? <CircleCheckIcon className="size-5 text-chart-2" /> : <CircleAlertIcon className="size-5 text-destructive" />}
            {r.ok ? '续费成功' : '续费未完成'}
          </CardTitle>
          <CardDescription>
            {r.ok ? `${r.name} 的${r.label}已续费，新的到期日是 ${r.expiresAt}。${r.again ? '（这笔订单之前已经入账，没有重复加期。）' : ''}` : r.reason}
          </CardDescription>
        </CardHeader>
        <CardContent />
        <CardFooter><Button asChild variant="outline"><Link href={`/members/${memberId}`}>回到会员详情</Link></Button></CardFooter>
      </Card>
    </div>
  )
}
