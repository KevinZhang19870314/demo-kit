// 界面主题：由环境变量 APP_THEME 控制，light（默认）或 dark，其它值一律按 light。
import 'server-only'
import { env } from '@/kit/env'

export type AppTheme = 'light' | 'dark'

export function currentTheme(): AppTheme {
  return env('APP_THEME')?.trim().toLowerCase() === 'dark' ? 'dark' : 'light'
}
