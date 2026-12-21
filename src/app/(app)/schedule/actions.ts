'use server'
// 课程表：会员报名与取消报名。
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { and, count, eq } from 'drizzle-orm'
import { requireUser } from '@/kit/auth'
import { db } from '@/kit/db'
import { classes, enrollments, members } from '@/server/db/schema'

export async function enrollAction(form: FormData): Promise<void> {
  await requireUser()
  const classId = Number(form.get('classId'))
  const memberId = Number(form.get('memberId'))
  if (!classId || !memberId) redirect('/schedule?msg=请先选择一位会员')
  const d = await db()
  const [cls] = await d.select().from(classes).where(eq(classes.id, classId))
  const [member] = await d.select().from(members).where(eq(members.id, memberId))
  if (!cls || !member) redirect('/schedule?msg=课程或会员不存在')
  if (member.expiresAt < cls.classDate) redirect(`/schedule?msg=${encodeURIComponent(`${member.name} 的会员卡在 ${member.expiresAt} 到期，不能报名这节课`)}`)
  const [{ n }] = await d.select({ n: count() }).from(enrollments).where(eq(enrollments.classId, classId))
  if (n >= cls.capacity) redirect(`/schedule?msg=${encodeURIComponent(`「${cls.title}」已经满员`)}`)
  const inserted = await d.insert(enrollments).values({ classId, memberId }).onConflictDoNothing().returning({ id: enrollments.id })
  revalidatePath('/schedule')
  revalidatePath('/dashboard')
  redirect(`/schedule?msg=${encodeURIComponent(inserted.length ? `${member.name} 已报名「${cls.title}」` : `${member.name} 已经报过这节课了`)}`)
}

export async function cancelAction(form: FormData): Promise<void> {
  await requireUser()
  const classId = Number(form.get('classId'))
  const memberId = Number(form.get('memberId'))
  await (await db()).delete(enrollments).where(and(eq(enrollments.classId, classId), eq(enrollments.memberId, memberId)))
  revalidatePath('/schedule')
  revalidatePath('/dashboard')
}
