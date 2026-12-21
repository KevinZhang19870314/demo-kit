// 会员：字段描述与增删改查（npm run gen:entity 生成，可改）。
// 改字段时：先改 src/server/db/schema.ts 里的表，再改这里的 fields，最后 npm run db:generate。
import 'server-only'
import { createCrud } from '@/kit/crud/service'
import type { EntitySpec } from '@/kit/crud/spec'
import { members } from '@/server/db/schema'

export const membersSpec: EntitySpec = {
  path: 'members',
  label: '会员',
  fields: [
    {
      name: 'name',
      label: '姓名',
      type: 'text',
      required: true
    },
    {
      name: 'phone',
      label: '手机号',
      type: 'phone',
      required: true
    },
    {
      name: 'plan',
      label: '会员卡类型',
      type: 'enum',
      required: true,
      options: [
        {
          value: 'month',
          label: '月卡'
        },
        {
          value: 'quarter',
          label: '季卡'
        },
        {
          value: 'year',
          label: '年卡'
        },
        {
          value: 'session',
          label: '次卡'
        }
      ]
    },
    {
      name: 'joinedAt',
      label: '入会日期',
      type: 'date',
      required: true
    },
    {
      name: 'expiresAt',
      label: '到期日期',
      type: 'date',
      required: true
    },
    {
      name: 'note',
      label: '备注',
      type: 'longtext'
    }
  ]
}

export const membersCrud = createCrud(members, membersSpec)
