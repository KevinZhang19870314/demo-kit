// 新建课程（npm run gen:entity 生成，可改）。
import { EntityForm } from '@/kit/crud/entity-form'
import { PageHeader } from '@/kit/shell/page-header'
import { classesCrud as crud } from '@/server/entities/classes'
import { createAction } from '../actions'

export default function Page() {
  return (
    <>
      <PageHeader title="新建课程" />
      <EntityForm spec={crud.spec} action={createAction} submitLabel="创建" />
    </>
  )
}
