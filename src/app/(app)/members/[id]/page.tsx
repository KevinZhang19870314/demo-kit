// 会员详情：续费收款 + 编辑资料。
import { notFound } from 'next/navigation'
import { CreditCardIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { EntityForm } from '@/kit/crud/entity-form'
import { PageHeader } from '@/kit/shell/page-header'
import { renewalPlans } from '@/data/pricing'
import { membersCrud as crud } from '@/server/entities/members'
import { payment } from '@/server/integrations'
import { updateAction } from '../actions'
import { renewAction } from './renew-action'

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>, searchParams: Promise<{ msg?: string }> }) {
  const id = Number((await params).id)
  const { msg } = await searchParams
  const row = Number.isInteger(id) ? await crud.get(id) : null
  if (!row) notFound()
  const mode = payment.mode()
  return (
    <>
      <PageHeader title="编辑会员" />
      {msg && <p className="mb-6 rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm">{msg}</p>}
      <div className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle>续费收款</CardTitle>
              <Badge variant={mode === 'real' ? 'default' : 'secondary'}>{mode === 'real' ? '真实收款' : '模拟收款'}</Badge>
            </div>
            <CardDescription>
              当前到期日 {String(row.expiresAt).slice(0, 10)}。付款成功后自动顺延。
              {mode === 'mock' && '还没配置收款凭证，点击后直接模拟付款成功。'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={renewAction.bind(null, id)} className="flex flex-col gap-3 sm:flex-row">
              <select name="plan" defaultValue="month" className="h-8 rounded-lg border border-input bg-background px-2.5 text-sm sm:w-64">
                {Object.entries(renewalPlans).map(([k, p]) => (
                  <option key={k} value={k}>{p.label} · ¥ {Number(p.amount).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</option>
                ))}
              </select>
              <Button type="submit"><CreditCardIcon className="size-4" />续费收款</Button>
            </form>
          </CardContent>
        </Card>
        <EntityForm spec={crud.spec} action={updateAction.bind(null, id)} values={row} />
      </div>
    </>
  )
}
