// 根布局（可改标题等元信息）。
import type { Metadata } from 'next'
import { connection } from 'next/server'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { site } from '@/data/site'
import { currentTheme } from '@/server/theme'
import '@/styles/globals.css'

export const metadata: Metadata = {
  title: `${site.brand.name} · ${site.brand.tagline}`,
  description: site.brand.description,
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // 主题来自运行时环境变量，所以每次请求都重新读取，不能在构建时定死。
  await connection()
  const dark = currentTheme() === 'dark'
  return (
    <html lang="zh-CN" data-scroll-behavior="smooth" className={dark ? 'dark' : undefined} style={{ colorScheme: dark ? 'dark' : 'light' }}>
      <body>
        <TooltipProvider>{children}</TooltipProvider>
        <Toaster richColors />
      </body>
    </html>
  )
}
