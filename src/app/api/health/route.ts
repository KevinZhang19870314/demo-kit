// 健康检查接口：在通用检查结果上多返回一个 theme 字段（当前生效的 light 或 dark）。
import { GET as baseGET } from '@/kit/health-route'
import { currentTheme } from '@/server/theme'

export async function GET() {
  const res = await baseGET()
  const body = await res.json() as Record<string, unknown>
  return Response.json({ ...body, theme: currentTheme() }, { status: res.status })
}
