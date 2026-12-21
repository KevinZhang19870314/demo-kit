// 新建会员（npm run gen:entity 生成，可改）。
import { EntityForm } from '@/kit/crud/entity-form'
import { PageHeader } from '@/kit/shell/page-header'
import { membersCrud as crud } from '@/server/entities/members'
import { createAction } from '../actions'

export default function Page() {
  return (
    <>
      <PageHeader title="新建会员" />
      <EntityForm spec={crud.spec} action={createAction} submitLabel="创建" />
    </>
  )
}
