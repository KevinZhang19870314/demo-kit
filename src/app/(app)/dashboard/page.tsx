// 总览：数字实时查数据库。
import { and, count, eq, gte, lte } from 'drizzle-orm'
import { CalendarCheckIcon, ClockAlertIcon, UserPlusIcon, UsersIcon } from 'lucide-react'
import { StatCards } from '@/blocks/app/stat-cards'
import { db } from '@/kit/db'
import { PageHeader } from '@/kit/shell/page-header'
import { classes, enrollments, members } from '@/server/db/schema'

const ymd = (d: Date) => d.toISOString().slice(0, 10)

export default async function DashboardPage() {
  const d = await db()
  // 按北京时间计算今天和本月
  const now = new Date(Date.now() + 8 * 3600 * 1000)
  const today = ymd(now)
  const monthStart = `${today.slice(0, 7)}-01`
  const in7 = ymd(new Date(now.getTime() + 7 * 86400 * 1000))
  const [[added], [active], [expiring], [upcoming], [booked]] = await Promise.all([
    d.select({ n: count() }).from(members).where(gte(members.joinedAt, monthStart)),
    d.select({ n: count() }).from(members).where(gte(members.expiresAt, today)),
    d.select({ n: count() }).from(members).where(and(gte(members.expiresAt, today), lte(members.expiresAt, in7))),
    d.select({ n: count() }).from(classes).where(gte(classes.classDate, today)),
    d.select({ n: count() }).from(enrollments).innerJoin(classes, eq(enrollments.classId, classes.id)).where(gte(classes.classDate, today)),
  ])
  return (
    <>
      <PageHeader title="总览" description={`燃力健身 · ${today.slice(0, 4)} 年 ${Number(today.slice(5, 7))} 月的经营情况。`} />
      <div className="flex flex-col gap-6">
        <StatCards items={[
          { label: '本月新增会员', value: String(added.n), icon: UserPlusIcon, hint: `自 ${Number(today.slice(5, 7))} 月 1 日起` },
          { label: '有效会员', value: String(active.n), icon: UsersIcon, hint: '会员卡未到期' },
          { label: '7 天内到期', value: String(expiring.n), icon: ClockAlertIcon, hint: '需要提醒续卡' },
          { label: '未来课程', value: String(upcoming.n), icon: CalendarCheckIcon, hint: `共 ${booked.n} 人次报名` },
        ]} />
      </div>
    </>
  )
}
