import { boolean, date, integer, numeric, pgTable, serial, text, timestamp, unique, varchar } from 'drizzle-orm/pg-core'
// 业务数据表（可改）。改完运行 npm run db:generate 生成迁移，重启后自动执行。
// 注意：这个文件只能用相对路径或包名导入，不能用 @/ 别名（drizzle-kit 不认）。

// 会员（npm run gen:entity 生成）
export const members = pgTable('members', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 200 }).notNull(),
  phone: varchar('phone', { length: 50 }).notNull(),
  plan: varchar('plan', { length: 50 }).notNull(),
  joinedAt: date('joined_at', { mode: 'string' }).notNull(),
  expiresAt: date('expires_at', { mode: 'string' }).notNull(),
  note: text('note'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

// 课程（npm run gen:entity 生成）
export const classes = pgTable('classes', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 200 }).notNull(),
  coach: varchar('coach', { length: 200 }).notNull(),
  classDate: date('class_date', { mode: 'string' }).notNull(),
  startTime: varchar('start_time', { length: 200 }).notNull(),
  room: varchar('room', { length: 200 }),
  capacity: integer('capacity').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

// 报名：会员报名某节课
export const enrollments = pgTable('enrollments', {
  id: serial('id').primaryKey(),
  classId: integer('class_id').notNull().references(() => classes.id, { onDelete: 'cascade' }),
  memberId: integer('member_id').notNull().references(() => members.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, t => [unique('enrollments_class_member_uq').on(t.classId, t.memberId)])

// 续费收款记录：支付会话编号唯一，防止刷新成功页重复加期
export const renewals = pgTable('renewals', {
  id: serial('id').primaryKey(),
  memberId: integer('member_id').notNull().references(() => members.id, { onDelete: 'cascade' }),
  plan: varchar('plan', { length: 50 }).notNull(),
  amount: numeric('amount', { precision: 14, scale: 2 }).notNull(),
  sessionId: varchar('session_id', { length: 200 }).notNull().unique(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
