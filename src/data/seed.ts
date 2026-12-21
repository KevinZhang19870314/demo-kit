// 种子数据（可改）：数据库第一次启动时自动写入一次。
// 改了种子想重新灌：本地删掉 .demo-kit/pgdata 后重启 npm run dev。
import type { Db } from '@/kit/db'
import { hashPassword } from '@/kit/auth'
import { kitUsers } from '@/kit/schema'
import { classes, enrollments, members } from '@/server/db/schema'
import { site } from './site'

// 日期按「今天」往前后推，保证演示时「本月新增」「即将到期」「未来课程」都有数据。
const day = (offset: number) => new Date(Date.now() + 8 * 3600 * 1000 + offset * 86400 * 1000).toISOString().slice(0, 10)
const thisMonthDay = (n: number) => `${day(0).slice(0, 7)}-${String(n).padStart(2, '0')}`

export async function seed(db: Db) {
  const names: Record<string, string> = { 'admin@demo.local': '周敏', 'frontdesk@demo.local': '陈立' }
  for (const a of site.demoAccounts) {
    await db.insert(kitUsers).values({
      email: a.email,
      name: names[a.email] ?? a.email.split('@')[0],
      role: a.role === '管理员' ? 'admin' : 'member',
      passwordHash: await hashPassword(a.password),
    }).onConflictDoNothing()
  }

  const memberRows = await db.insert(members).values([
    { name: '王磊', phone: '138 0011 2201', plan: 'year', joinedAt: '2026-01-08', expiresAt: '2027-01-07', note: '常约早课，有私教意向。' },
    { name: '李婷', phone: '139 0022 3302', plan: 'quarter', joinedAt: '2026-10-02', expiresAt: day(5) },
    { name: '赵静', phone: '136 0033 4403', plan: 'month', joinedAt: '2026-11-25', expiresAt: day(3), note: '提醒续卡。' },
    { name: '孙浩', phone: '137 0044 5504', plan: 'year', joinedAt: '2026-03-15', expiresAt: '2027-03-14' },
    { name: '周雨桐', phone: '135 0055 6605', plan: 'month', joinedAt: thisMonthDay(2), expiresAt: day(12) },
    { name: '吴凯', phone: '158 0066 7706', plan: 'quarter', joinedAt: thisMonthDay(5), expiresAt: day(80) },
    { name: '郑晓燕', phone: '159 0077 8807', plan: 'session', joinedAt: thisMonthDay(9), expiresAt: day(60), note: '次卡 20 次。' },
    { name: '冯建国', phone: '186 0088 9908', plan: 'year', joinedAt: thisMonthDay(14), expiresAt: day(350) },
    { name: '陈思远', phone: '187 0099 1009', plan: 'month', joinedAt: '2026-09-01', expiresAt: day(-20), note: '已过期，待跟进。' },
    { name: '黄佳怡', phone: '188 0100 2110', plan: 'quarter', joinedAt: thisMonthDay(18), expiresAt: day(95) },
  ]).returning({ id: members.id })

  const classRows = await db.insert(classes).values([
    { title: '燃脂搏击', coach: '马力', classDate: day(1), startTime: '19:00', room: '一号操房', capacity: 12 },
    { title: '晨间瑜伽', coach: '林夏', classDate: day(1), startTime: '07:30', room: '二号操房', capacity: 15 },
    { title: '动感单车', coach: '许凯', classDate: day(2), startTime: '19:30', room: '单车房', capacity: 3 },
    { title: '力量训练基础', coach: '马力', classDate: day(3), startTime: '18:30', room: '力量区', capacity: 8 },
    { title: '普拉提核心', coach: '林夏', classDate: day(4), startTime: '10:00', room: '二号操房', capacity: 10 },
  ]).returning({ id: classes.id })

  const m = memberRows.map(r => r.id)
  const c = classRows.map(r => r.id)
  await db.insert(enrollments).values([
    { classId: c[0], memberId: m[0] }, { classId: c[0], memberId: m[3] }, { classId: c[0], memberId: m[5] },
    { classId: c[1], memberId: m[1] }, { classId: c[1], memberId: m[4] },
    { classId: c[2], memberId: m[0] }, { classId: c[2], memberId: m[6] }, { classId: c[2], memberId: m[7] },
    { classId: c[3], memberId: m[3] },
  ])
}
