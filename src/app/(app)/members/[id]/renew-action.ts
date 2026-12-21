'use server'
// 续费收款：创建支付订单并跳转。配了 STRIPE_SECRET_KEY 走真实 Stripe，没配走模拟支付。
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { requireUser } from '@/kit/auth'
import { db } from '@/kit/db'
import { isRenewalPlan, renewalPlans } from '@/data/pricing'
import { members } from '@/server/db/schema'
import { payment } from '@/server/integrations'

export async function renewAction(memberId: number, form: FormData): Promise<void> {
  await requireUser()
  const plan = form.get('plan')
  if (!isRenewalPlan(plan)) redirect(`/members/${memberId}?msg=${encodeURIComponent('请选择续费的卡类型')}`)
  const [member] = await (await db()).select().from(members).where(eq(members.id, memberId))
  if (!member) redirect('/members')
  const item = renewalPlans[plan]
  const h = await headers()
  const origin = `${h.get('x-forwarded-proto') ?? 'http'}://${h.get('x-forwarded-host') ?? h.get('host')}`
  const base = `${origin}/members/${memberId}`
  let url: string
  try {
    ;({ url } = await payment().createCheckout({
      orderNo: `RN${memberId}-${Date.now()}`,
      title: `燃力健身 · ${member.name} 续费${item.label}`,
      amount: item.amount,
      currency: 'cny',
      successUrl: `${base}/renewed?plan=${plan}`,
      cancelUrl: base,
      metadata: { member_id: String(memberId), plan },
    }))
  } catch (e) {
    redirect(`${base}?msg=${encodeURIComponent(e instanceof Error ? e.message : '创建支付失败，请稍后再试')}`)
  }
  redirect(url)
}
