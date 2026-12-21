// 课程：字段描述与增删改查（npm run gen:entity 生成，可改）。
// 改字段时：先改 src/server/db/schema.ts 里的表，再改这里的 fields，最后 npm run db:generate。
import 'server-only'
import { createCrud } from '@/kit/crud/service'
import type { EntitySpec } from '@/kit/crud/spec'
import { classes } from '@/server/db/schema'

export const classesSpec: EntitySpec = {
  path: 'classes',
  label: '课程',
  fields: [
    {
      name: 'title',
      label: '课程名称',
      type: 'text',
      required: true
    },
    {
      name: 'coach',
      label: '教练',
      type: 'text',
      required: true
    },
    {
      name: 'classDate',
      label: '上课日期',
      type: 'date',
      required: true
    },
    {
      name: 'startTime',
      label: '开始时间',
      type: 'text',
      required: true
    },
    {
      name: 'room',
      label: '教室',
      type: 'text'
    },
    {
      name: 'capacity',
      label: '名额',
      type: 'int',
      required: true
    }
  ]
}

export const classesCrud = createCrud(classes, classesSpec)
