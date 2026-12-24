import type { Lang } from '../site';

/** Every word of the blog's own interface, in both languages, matched key for key like the site's copy. */
export interface BlogCopy {
  meta: { title: string; description: string };
  /** the link to the blog from the rest of the site */
  link: string;
  title: string;
  lead: string;
  empty: string;
  emptyCta: string;
  all: string;
  draft: string;
  read: string;
  minRead: string;
  by: string;
  home: string;
  back: string;
  kicker: string;
  end: string;
  more: string;
  reel: string;
  onlyIn: string;
  onlyInGo: string;
  tools: { label: string; smaller: string; bigger: string; focus: string };
  sticker: { make: string; title: string; style: string; format: string; styles: [string, string, string, string]; formats: [string, string, string]; drawing: string; ready: string; copy: string; copied: string; blocked: string; close: string; sign: string };
  zoom: { open: string; openCover: string; label: string; zoomIn: string; zoomOut: string; fit: string; close: string };
  compare: { before: string; after: string; label: string };
  code: { copy: string; copied: string; label: string };
  scores: { theft: string; carryOn: string; confront: string; others: string; axis: string; alt: string; s: string };
}

export const blogCopy: Record<Lang, BlogCopy> = {
  en: {
    meta: { title: 'Blog: video editing, motion and websites | Kamyar Kazemi', description: 'Posts by Kamyar Kazemi on video editing, motion design, building websites, and the games behind the videos: how the work is done, step by step.' },
    link: 'Blog',
    title: 'The blog',
    lead: 'How I edit, animate and build websites, and what I find when I take games apart.',
    empty: 'The first post is on its way. Until then, the edits are on Instagram.',
    emptyCta: 'See the reels',
    all: 'All',
    draft: 'Draft',
    read: 'Read it',
    minRead: 'min read',
    by: 'By',
    home: 'Home',
    back: 'All posts',
    kicker: 'BLOG',
    end: 'Tell me what you need and send me what you have. You talk to me directly, and you get the price from me.',
    more: 'More posts',
    reel: 'Watch the video this post goes with',
    onlyIn: 'This post is only in English for now.',
    onlyInGo: 'Read it in English',
    tools: { label: 'Reading tools', smaller: 'Smaller text', bigger: 'Larger text', focus: 'Focus' },
    sticker: { make: 'Copy as sticker', title: 'Sticker', style: 'Style', format: 'Format', styles: ['Paper note', 'Red print', 'Reel caption', 'Sticker title'], formats: ['Square', 'Post 4:5', 'Story 9:16'], drawing: 'Drawing your sticker…', ready: 'Here is your sticker.', copy: 'Copy image', copied: 'Copied. Paste it into a story or a DM.', blocked: 'This browser does not allow copying images. Right-click or long-press the sticker to save it.', close: 'Close', sign: 'KAMYAR KAZEMI · BLOG' },
    zoom: { open: 'Open full size', openCover: 'Open the cover full size', label: 'Full size view', zoomIn: 'Zoom in', zoomOut: 'Zoom out', fit: 'Fit', close: 'Close' },
    compare: { before: 'BEFORE', after: 'AFTER', label: 'Compare before and after' },
    code: { copy: 'Copy', copied: 'Copied', label: 'Code' },
    scores: { theft: 'the theft', carryOn: 'carry on', confront: 'confront', others: 'the others', axis: 'seconds after the theft', s: 's', alt: 'Line chart over eleven seconds. Carry on leads at 0.43. At the theft, confront jumps to 0.57 and leads for almost six seconds, then falls until carry on leads again.' },
  },
  fa: {
    meta: { title: 'بلاگ: ادیت ویدیو، موشن و سایت | کامیار کاظمی', description: 'نوشته‌های کامیار کاظمی درباره‌ی ادیت ویدیو، موشن دیزاین، ساخت سایت و بازی‌ها: کار چطور انجام می‌شه، قدم به قدم.' },
    link: 'بلاگ',
    title: 'بلاگ',
    lead: 'این‌که چطور ادیت می‌کنم، موشن می‌سازم و سایت بالا میارم، و وقتی بازی‌ها رو باز می‌کنم چی پیدا می‌کنم.',
    empty: 'اولین نوشته تو راهه. تا اون موقع، ادیت‌ها توی اینستاگرامه.',
    emptyCta: 'ریلزها رو ببین',
    all: 'همه',
    draft: 'پیش‌نویس',
    read: 'بخون',
    minRead: 'دقیقه مطالعه',
    by: 'نوشته‌ی',
    home: 'خانه',
    back: 'همه‌ی نوشته‌ها',
    kicker: 'بلاگ',
    end: 'بگو چی لازم داری و هرچی آماده داری بفرست. مستقیم با خودم حرف می‌زنی و قیمتش رو از خودم می‌گیری.',
    more: 'نوشته‌های دیگه',
    reel: 'ویدیوی این نوشته رو ببین',
    onlyIn: 'این نوشته فعلاً فقط به انگلیسیه.',
    onlyInGo: 'نسخه‌ی انگلیسی رو بخون',
    tools: { label: 'ابزار خوندن', smaller: 'متن کوچک‌تر', bigger: 'متن بزرگ‌تر', focus: 'تمرکز' },
    sticker: { make: 'استیکرش کن', title: 'استیکر', style: 'سبک', format: 'اندازه', styles: ['کاغذ', 'چاپ قرمز', 'زیرنویس ریلز', 'تیتر استیکری'], formats: ['مربع', 'پست ۴:۵', 'استوری ۹:۱۶'], drawing: 'دارم استیکرت رو می‌کشم…', ready: 'استیکرت آماده‌ست.', copy: 'کپی تصویر', copied: 'کپی شد. توی استوری یا دایرکت پیست کن.', blocked: 'این مرورگر اجازه‌ی کپی تصویر نمی‌ده. روی استیکر راست‌کلیک کن یا نگه دار تا ذخیره‌ش کنی.', close: 'بستن', sign: 'KAMYAR KAZEMI · BLOG' },
    zoom: { open: 'نمایش در اندازه‌ی کامل', openCover: 'نمایش کاور در اندازه‌ی کامل', label: 'نمایش بزرگ', zoomIn: 'بزرگ‌نمایی', zoomOut: 'کوچک‌نمایی', fit: 'اندازه', close: 'بستن' },
    compare: { before: 'BEFORE', after: 'AFTER', label: 'مقایسه‌ی قبل و بعد' },
    code: { copy: 'کپی', copied: 'کپی شد', label: 'کد' },
    scores: { theft: 'دزدی', carryOn: 'ادامه‌ی کار', confront: 'دعوا', others: 'بقیه', axis: 'ثانیه بعد از دزدی', s: '', alt: 'نمودار خطی یازده ثانیه. «ادامه‌ی کار» با ۰٫۴۳ جلوئه. لحظه‌ی دزدی، «دعوا» می‌پره روی ۰٫۵۷ و تقریباً شش ثانیه جلو می‌مونه، بعد پایین میاد تا دوباره «ادامه‌ی کار» جلو بیفته.' },
  },
};
