// 课程表：按日期看课程，直接给会员报名或取消报名。
import { asc, eq } from 'drizzle-orm'
import { CalendarDaysIcon, UserMinusIcon } from 'lucide-react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { db } from '@/kit/db'
import { PageHeader } from '@/kit/shell/page-header'
import { classes, enrollments, members } from '@/server/db/schema'
import { cancelAction, enrollAction } from './actions'

const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

function dayLabel(date: string) {
  const [y, m, d] = date.split('-').map(Number)
  return `${m} 月 ${d} 日 ${weekdays[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]}`
}

export default async function SchedulePage({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const { msg } = await searchParams
  const d = await db()
  const [classRows, memberRows, enrollRows] = await Promise.all([
    d.select().from(classes).orderBy(asc(classes.classDate), asc(classes.startTime)),
    d.select().from(members).orderBy(asc(members.name)),
    d.select({ classId: enrollments.classId, memberId: enrollments.memberId, name: members.name })
      .from(enrollments).innerJoin(members, eq(enrollments.memberId, members.id)).orderBy(asc(enrollments.createdAt)),
  ])
  const byDate = new Map<string, typeof classRows>()
  for (const c of classRows) byDate.set(c.classDate, [...(byDate.get(c.classDate) ?? []), c])

  return (
    <>
      <PageHeader
        title="课程表"
        description="按日期查看课程，在课程卡片上选会员即可报名。"
        actions={<Button asChild><Link href="/classes/new">排一节新课</Link></Button>}
      />
      {msg && <p className="mb-6 rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm">{msg}</p>}
      {classRows.length === 0 && (
        <Card><CardContent className="py-10 text-center text-sm text-muted-foreground">还没有课程，点右上角「排一节新课」。</CardContent></Card>
      )}
      <div className="flex flex-col gap-8">
        {[...byDate.entries()].map(([date, list]) => (
          <section key={date} className="flex flex-col gap-4">
            <h2 className="flex items-center gap-2 text-base font-medium"><CalendarDaysIcon className="size-4 text-muted-foreground" />{dayLabel(date)}</h2>
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((c) => {
                const joined = enrollRows.filter(e => e.classId === c.id)
                const joinedIds = new Set(joined.map(e => e.memberId))
                const full = joined.length >= c.capacity
                const candidates = memberRows.filter(m => !joinedIds.has(m.id) && m.expiresAt >= c.classDate)
                return (
                  <Card key={c.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle>{c.title}</CardTitle>
                        <Badge variant={full ? 'destructive' : 'secondary'} className="tabular-nums">{joined.length} / {c.capacity} 人</Badge>
                      </div>
                      <CardDescription>{c.startTime} · {c.coach} 教练{c.room ? ` · ${c.room}` : ''}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-2">
                      {joined.length === 0 && <p className="text-sm text-muted-foreground">还没有人报名。</p>}
                      {joined.map(e => (
                        <form key={e.memberId} action={cancelAction} className="flex items-center justify-between text-sm">
                          <input type="hidden" name="classId" value={c.id} />
                          <input type="hidden" name="memberId" value={e.memberId} />
                          <span>{e.name}</span>
                          <Button type="submit" variant="ghost" size="sm"><UserMinusIcon className="size-4" />取消</Button>
                        </form>
                      ))}
                    </CardContent>
                    <CardFooter>
                      {full
                        ? <p className="text-sm text-muted-foreground">已满员，不能再报名。</p>
                        : (
                            <form action={enrollAction} className="flex w-full gap-2">
                              <input type="hidden" name="classId" value={c.id} />
                              <select name="memberId" defaultValue="" className="h-8 min-w-0 flex-1 rounded-lg border border-input bg-background px-2.5 text-sm">
                                <option value="" disabled>选择会员</option>
                                {candidates.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                              </select>
                              <Button type="submit" variant="outline">报名</Button>
                            </form>
                          )}
                    </CardFooter>
                  </Card>
                )
              })}
            </div>
          </section>
        ))}
      </div>
    </>
  )
}
