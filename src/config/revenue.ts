// 变现入口配置（构建时由 Cloudflare Pages 环境变量注入，没有就留空，功能自动隐藏/降级）
export const revenue = {
  // 「说母语出英文」Pro 订阅 / 次数包的 Creem 结账链接
  englishProUrl: (import.meta.env.PUBLIC_ENGLISH_PRO_URL ?? '').trim(),
  // 「八字紫微排盘」完整解读的 Creem 结账链接（留空 = 完整解读免费开放）
  baziFullUrl: (import.meta.env.PUBLIC_BAZI_FULL_URL ?? '').trim(),
  // 「知识问答」去广告 / Pro 订阅的 Creem 结账链接
  quizProUrl: (import.meta.env.PUBLIC_QUIZ_PRO_URL ?? '').trim(),
};
