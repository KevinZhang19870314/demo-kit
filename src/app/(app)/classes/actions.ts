'use server'
// 课程：表单提交与删除（npm run gen:entity 生成，可改）。
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireUser } from '@/kit/auth'
import type { FormState } from '@/kit/crud/entity-form'
import { classesCrud as crud } from '@/server/entities/classes'

export async function createAction(_state: FormState, form: FormData): Promise<FormState> {
  await requireUser()
  const r = await crud.create(form)
  if (!r.ok) return { errors: r.errors }
  revalidatePath('/classes')
  redirect('/classes')
}

export async function updateAction(id: number, _state: FormState, form: FormData): Promise<FormState> {
  await requireUser()
  const r = await crud.update(id, form)
  if (!r.ok) return { errors: r.errors }
  revalidatePath('/classes')
  redirect('/classes')
}

export async function deleteAction(form: FormData): Promise<void> {
  await requireUser()
  await crud.remove(Number(form.get('id')))
  revalidatePath('/classes')
}
