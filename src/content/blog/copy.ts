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
  listen: string;
  read: string;
  min: string;
  home: string;
  back: string;
  kicker: string;
  how: string;
  onlyIn: string;
  onlyInGo: string;
  tools: { label: string; smaller: string; bigger: string; focus: string; follow: string };
  tape: { region: string; play: string; pause: string; rewind: string; forward: string; strip: string; hint: string; speed: string; chapter: string; jump: string; failed: string };
  transcript: { title: string; from: string };
  preview: { pick: string; change: string; clock: string; voice: string; loading: string; bad: string; note: string; noteVoice: string };
  sticker: { make: string; title: string; style: string; format: string; styles: [string, string, string, string]; formats: [string, string, string]; drawing: string; ready: string; copy: string; copied: string; blocked: string; close: string; sign: string };
  zoom: { open: string; openCover: string; label: string; zoomIn: string; zoomOut: string; fit: string; close: string };
  compare: { before: string; after: string; label: string };
}

export const blogCopy: Record<Lang, BlogCopy> = {
  en: {
    meta: { title: 'Blog | Kamyar Kazemi', description: 'Posts on editing, motion and building for the web, each one read aloud in Kamyar Kazemi’s own voice.' },
    link: 'Blog',
    title: 'The blog',
    lead: 'Every post is read to you in my own voice. Press play and the words ink in as I say them, or grab the tape and drag it back and forth.',
    empty: 'The first post is on its way. Until then, the edits are on Instagram.',
    emptyCta: 'See the reels',
    all: 'All',
    draft: 'Draft',
    listen: 'Listen',
    read: 'Read',
    min: 'min',
    home: 'Home',
    back: 'All posts',
    kicker: 'BLOG',
    how: 'Press play, hold the arrows or drag the film at the bottom. Space plays and pauses, left and right scrub. Select a sentence to make it a sticker.',
    onlyIn: 'This post is only in English for now.',
    onlyInGo: 'Read it in English',
    tools: { label: 'Reading tools', smaller: 'Smaller text', bigger: 'Larger text', focus: 'Focus', follow: 'Follow along' },
    tape: { region: 'Voice tape', play: 'Play', pause: 'Pause', rewind: 'Rewind (hold)', forward: 'Forward (hold)', strip: 'Voice tape: drag, or use the arrow keys, to scrub', hint: 'DRAG ME BACK AND FORTH', speed: 'Playback speed', chapter: 'Start', jump: 'Jump to', failed: 'The recording did not load. The words still play at speaking pace.' },
    transcript: { title: 'Full transcript of the recording', from: 'Play from' },
    preview: { pick: 'Try a recording', change: 'Change recording', clock: 'Voice: sample clock', voice: 'Voice', loading: 'Loading', bad: 'That file could not be read. Try an MP3 or WAV.', note: 'Draft preview. No recording yet: a silent sample clock plays it at speaking pace.', noteVoice: 'Draft preview, timed to your recording and spread evenly across its length.' },
    sticker: { make: 'Copy as sticker', title: 'Sticker', style: 'Style', format: 'Format', styles: ['Paper note', 'Red print', 'Reel caption', 'Sticker title'], formats: ['Square', 'Post 4:5', 'Story 9:16'], drawing: 'Drawing your sticker…', ready: 'Here is your sticker.', copy: 'Copy image', copied: 'Copied. Paste it into a story or a DM.', blocked: 'This browser does not allow copying images. Right-click or long-press the sticker to save it.', close: 'Close', sign: 'KAMYAR KAZEMI · BLOG' },
    zoom: { open: 'Open full size', openCover: 'Open the cover full size', label: 'Full size view', zoomIn: 'Zoom in', zoomOut: 'Zoom out', fit: 'Fit', close: 'Close' },
    compare: { before: 'BEFORE', after: 'AFTER', label: 'Compare before and after' },
  },
  fa: {
    meta: { title: 'بلاگ | کامیار کاظمی', description: 'نوشته‌هایی درباره‌ی ادیت، موشن و ساختن برای وب؛ هر کدوم با صدای خود کامیار کاظمی.' },
    link: 'بلاگ',
    title: 'بلاگ',
    lead: 'هر نوشته رو با صدای خودم برات خوندم. پلی رو بزن تا کلمه‌ها همون‌جوری که می‌گمشون جوهری بشن، یا نوار رو بگیر و عقب و جلو بکش.',
    empty: 'اولین نوشته تو راهه. تا اون موقع، ادیت‌ها توی اینستاگرامه.',
    emptyCta: 'ریلزها رو ببین',
    all: 'همه',
    draft: 'پیش‌نویس',
    listen: 'گوش بده',
    read: 'بخون',
    min: 'دقیقه',
    home: 'خانه',
    back: 'همه‌ی نوشته‌ها',
    kicker: 'BLOG',
    how: 'پلی رو بزن، فلش‌ها رو نگه دار یا فیلم پایین صفحه رو بکش. اسپیس پخش و مکث می‌کنه، چپ و راست عقب و جلو می‌برن. یه جمله رو انتخاب کن تا استیکرش کنی.',
    onlyIn: 'این نوشته فعلاً فقط به انگلیسیه.',
    onlyInGo: 'نسخه‌ی انگلیسی رو بخون',
    tools: { label: 'ابزار خوندن', smaller: 'متن کوچک‌تر', bigger: 'متن بزرگ‌تر', focus: 'تمرکز', follow: 'همراه صدا' },
    tape: { region: 'نوار صدا', play: 'پخش', pause: 'مکث', rewind: 'عقب (نگه دار)', forward: 'جلو (نگه دار)', strip: 'نوار صدا: بکش یا با فلش‌ها جابه‌جا کن', hint: 'DRAG ME BACK AND FORTH', speed: 'سرعت پخش', chapter: 'شروع', jump: 'برو به', failed: 'صدا بارگذاری نشد. کلمه‌ها همچنان با سرعت حرف زدن پخش می‌شن.' },
    transcript: { title: 'متن کامل صدا', from: 'پخش از' },
    preview: { pick: 'امتحان با یه صدا', change: 'عوض کردن صدا', clock: 'صدا: ساعت نمونه', voice: 'صدا', loading: 'در حال بارگذاری', bad: 'این فایل خونده نشد. یه MP3 یا WAV امتحان کن.', note: 'پیش‌نمایش پیش‌نویس. هنوز صدایی نیست: یه ساعت بی‌صدا با سرعت حرف زدن پخشش می‌کنه.', noteVoice: 'پیش‌نمایش پیش‌نویس، با صدای تو و پخش یکنواخت در طولش.' },
    sticker: { make: 'استیکرش کن', title: 'استیکر', style: 'سبک', format: 'اندازه', styles: ['کاغذ', 'چاپ قرمز', 'زیرنویس ریلز', 'تیتر استیکری'], formats: ['مربع', 'پست ۴:۵', 'استوری ۹:۱۶'], drawing: 'دارم استیکرت رو می‌کشم…', ready: 'استیکرت آماده‌ست.', copy: 'کپی تصویر', copied: 'کپی شد. توی استوری یا دایرکت پیست کن.', blocked: 'این مرورگر اجازه‌ی کپی تصویر نمی‌ده. روی استیکر راست‌کلیک کن یا نگه دار تا ذخیره‌ش کنی.', close: 'بستن', sign: 'KAMYAR KAZEMI · BLOG' },
    zoom: { open: 'نمایش در اندازه‌ی کامل', openCover: 'نمایش کاور در اندازه‌ی کامل', label: 'نمایش بزرگ', zoomIn: 'بزرگ‌نمایی', zoomOut: 'کوچک‌نمایی', fit: 'اندازه', close: 'بستن' },
    compare: { before: 'BEFORE', after: 'AFTER', label: 'مقایسه‌ی قبل و بعد' },
  },
};
