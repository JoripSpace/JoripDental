export const cmsConfig = {
  id: 'jorip-dental',
  name: 'JORIP DENTAL · JoripCMS',
  adminTitle: 'JORIP DENTAL · JoripCMS',
  adminDescription: '홈페이지 운영 및 콘텐츠 관리',
  adminBaseUrl: 'https://jorip-dental.joripspace.run/admin',
  emailDomain: 'jorip-dental.joripspace.run',
  lmsVideoProviders: ['youtube', 'vimeo', 'cloudflare-stream'],
  modules: [
    'dashboard',
    'users',
    'inquiries',
    'cases',
    'faqs',
    'posts',
    'forms',
    'shop',
    'lms',
    'media',
    'audit',
    'operations',
    'modules',
    'settings',
  ],
} as const;

export type CmsModuleId = (typeof cmsConfig.modules)[number];

