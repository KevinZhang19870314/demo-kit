// 应用的名称与文案（可改）。全部用假数据，但要像真的。
export const site = {
  brand: {
    name: '燃力健身',
    tagline: '会员与课程管理',
    description: '连锁健身房的会员登记、到期提醒与排课报名系统（演示）。',
  },
  // 登录页提示的演示账号；种子数据里的账号与这里一致（src/data/seed.ts）。
  demoAccounts: [
    { email: 'admin@demo.local', password: 'demo1234', role: '管理员' },
    { email: 'frontdesk@demo.local', password: 'demo1234', role: '前台' },
  ],
}
