// Work for The Sailors (owner, 2026-12-03): the three live sites he built, first among the works, each with its story.
// The stories come from the owner's own account ("the old sites were static and had no Saudi character; the emails
// from the contact forms looked bad, now they arrive beautiful and in the site's style") and from what each live site
// shows. No numbers, dates or claims beyond that. The "before" capture is the previous thesailors.ai home page as the
// Wayback Machine archived it on 21 January 2025. CoffeeTalk had no earlier site of its own, so it has no "before".
// Screenshots: public/work/<image>.webp (desktop, 1080 px wide) and <image>-m.webp (phone, 375 px wide), captured
// 2026-12-03 from the live sites in Brave.
import type { Lang } from "@/lib/i18n";

export type SailorsBeat = { label: string; text: string };

export type SailorsProject = {
  slug: string;
  title: string;
  domain: string;
  href: string;
  image: string;
  imageMobile: string;
  // Intrinsic sizes, so the tall captures keep their height before they load (the scroll scrub measures them).
  size: [number, number];
  sizeMobile: [number, number];
  before?: { image: string; caption: string };
  kind: string;
  summary: string;
  beats: SailorsBeat[];
  chips: string[];
};

type SailorsContent = {
  label: string;
  h2: [string, string];
  lead: string;
  visit: string;
  before: string;
  after: string;
  shot: (title: string) => string;
  phone: (title: string) => string;
  projects: SailorsProject[];
};

const IMAGES = {
  ai: { image: "/work/sailors-ai.webp", size: [1080, 4851], imageMobile: "/work/sailors-ai-m.webp", sizeMobile: [375, 5000] },
  art: { image: "/work/sailors-art.webp", size: [1080, 5250], imageMobile: "/work/sailors-art-m.webp", sizeMobile: [375, 5000] },
  coffee: { image: "/work/coffeetalk.webp", size: [1080, 3456], imageMobile: "/work/coffeetalk-m.webp", sizeMobile: [375, 5000] },
} satisfies Record<string, Pick<SailorsProject, "image" | "size" | "imageMobile" | "sizeMobile">>;

export const sailors: Record<Lang, SailorsContent> = {
  en: {
    label: "Work · The Sailors",
    h2: ["Three Saudi sites.", "Built to feel alive."],
    lead: "The Sailors' old sites were static, had nothing Saudi about them, and the emails from their contact forms looked bad. I rebuilt them around the Kingdom, and built CoffeeTalk's launch site the same way: motion, Arabic and English, sound, and enquiry emails in each site's own style.",
    visit: "Visit the site",
    before: "Before",
    after: "Now",
    shot: (title) => `The ${title} website, scrolling from the top`,
    phone: (title) => `The ${title} website on a phone`,
    projects: [
      {
        slug: "the-sailors-ai",
        title: "The Sailors",
        domain: "thesailors.ai",
        href: "https://www.thesailors.ai/",
        ...IMAGES.ai,
        before: {
          image: "/work/sailors-ai-before.webp",
          caption: "The old thesailors.ai home page, as the Wayback Machine archived it in January 2025",
        },
        kind: "Company website · AI and digital transformation",
        summary: "The main site of The Sailors, a digital transformation and AI company sailing from Al Khobar.",
        beats: [
          {
            label: "Before",
            text: "A static page with a generic globe. Nothing on it said Saudi Arabia, and enquiries from the contact form arrived as badly formatted emails.",
          },
          {
            label: "What I built",
            text: "A site that moves and feels Saudi: an opening scene at sea where The Sailors' sail rides the swell in 3D, an animated Al Khobar skyline in the hero, an interactive map from the Kingdom across the Gulf to the Levant, and the Hijri date beside Al Khobar's clock. In Arabic and English, with sound.",
          },
          {
            label: "Now",
            text: "Every enquiry from the contact form reaches the team as an email designed in the site's own style.",
          },
        ],
        chips: ["Next.js", "Arabic & English", "Animated hero", "3D intro", "Interactive map", "Sound design", "Branded emails"],
      },
      {
        slug: "the-sailors-art",
        title: "The Sailors ART",
        domain: "thesailors.art",
        href: "https://thesailors.art/",
        ...IMAGES.art,
        kind: "Event management company website",
        summary: "The Sailors' events company in the Eastern Province: corporate events, festivals, expos and talent programmes.",
        beats: [
          {
            label: "Before",
            text: "Like the main site, the old one was static and had nothing Saudi about it, and its enquiry emails looked bad.",
          },
          {
            label: "What I built",
            text: "A night sea of light behind the headline, a map of the cities they work in from the Gulf to every corner of the Kingdom, and the events themselves as the story. Night mode, sound, Arabic and English.",
          },
          {
            label: "Now",
            text: "An event brief form (service, date, city, audience and budget) whose every request reaches the team as an email in the site's style.",
          },
        ],
        chips: ["Next.js", "Arabic & English", "Night mode", "Particle hero", "Event brief form", "Branded emails"],
      },
      {
        slug: "coffeetalk",
        title: "CoffeeTalk",
        domain: "coffeetalks.co",
        href: "https://coffeetalks.co/",
        ...IMAGES.coffee,
        kind: "Launch site · AI coffee app",
        summary: "The launch site of CoffeeTalk, Saudi Arabia's AI-native coffee platform, before the app reaches the stores.",
        beats: [
          {
            label: "The challenge",
            text: "The app wasn't in the stores yet, so the site had to show it working.",
          },
          {
            label: "What I built",
            text: "A phone that plays an order from start to finish: a voice request for Saudi coffee with cardamom and Sukkari dates, matched to a café, then brewing, on its way and delivered. Saudi coffee culture throughout, cities from Riyadh to AlUla, \"Scroll to stir\", Arabic and English, and sound.",
          },
          {
            label: "Now",
            text: "One site for every side of the platform: coffee lovers, cafés and roasteries, and drivers.",
          },
        ],
        chips: ["Arabic & English", "Animated app demo", "Sound design", "Saudi coffee culture"],
      },
    ],
  },
  ar: {
    label: "الأعمال · The Sailors",
    h2: ["ثلاثة مواقع سعودية.", "مبنية لتنبض بالحياة."],
    lead: "كانت مواقع The Sailors القديمة ساكنة وثابتة، لا شيء فيها يشبه السعودية، وكانت رسائل نماذج التواصل تصل بشكل سيئ. أعدت بناءها حول هوية المملكة، وبنيت موقع إطلاق CoffeeTalk بالروح نفسها: حركة، وعربي وإنجليزي، وصوت، ورسائل تصل بتصميم كل موقع.",
    visit: "زيارة الموقع",
    before: "قبل",
    after: "الآن",
    shot: (title) => `موقع ${title} من الأعلى أثناء التمرير`,
    phone: (title) => `موقع ${title} على الجوال`,
    projects: [
      {
        slug: "the-sailors-ai",
        title: "The Sailors",
        domain: "thesailors.ai",
        href: "https://www.thesailors.ai/ar/",
        ...IMAGES.ai,
        before: {
          image: "/work/sailors-ai-before.webp",
          caption: "الصفحة الرئيسية القديمة لـ thesailors.ai كما حفظها أرشيف Wayback Machine في يناير 2025",
        },
        kind: "موقع شركة · الذكاء الاصطناعي والتحول الرقمي",
        summary: "الموقع الرئيسي لـ The Sailors، شركة تحول رقمي وذكاء اصطناعي تنطلق من الخُبر.",
        beats: [
          {
            label: "قبل",
            text: "صفحة ساكنة فيها كرة أرضية عامة، لا شيء فيها يقول السعودية، وكانت رسائل نموذج التواصل تصل بتنسيق سيئ.",
          },
          {
            label: "ما بنيته",
            text: "موقع يتحرك ويشبه السعودية: مشهد افتتاحي في البحر يركب فيه شراع The Sailors الموج بتقنية ثلاثية الأبعاد، وأفق الخُبر متحركًا في الواجهة، وخريطة تفاعلية من المملكة عبر الخليج حتى بلاد الشام، والتاريخ الهجري بجانب ساعة الخُبر. بالعربي والإنجليزي، ومع صوت.",
          },
          {
            label: "الآن",
            text: "كل رسالة من نموذج التواصل تصل إلى الفريق كبريد مصمم بأسلوب الموقع نفسه.",
          },
        ],
        chips: ["Next.js", "عربي وإنجليزي", "واجهة متحركة", "مقدمة ثلاثية الأبعاد", "خريطة تفاعلية", "تصميم صوتي", "رسائل بهوية الموقع"],
      },
      {
        slug: "the-sailors-art",
        title: "The Sailors ART",
        domain: "thesailors.art",
        href: "https://thesailors.art/ar/",
        ...IMAGES.art,
        kind: "موقع شركة لإدارة الفعاليات",
        summary: "شركة الفعاليات التابعة لـ The Sailors في المنطقة الشرقية: فعاليات الشركات والمهرجانات والمعارض وبرامج المواهب.",
        beats: [
          {
            label: "قبل",
            text: "مثل الموقع الرئيسي، كان القديم ساكنًا بلا طابع سعودي، وكانت رسائل التواصل فيه تصل بشكل سيئ.",
          },
          {
            label: "ما بنيته",
            text: "بحر ليلي من الضوء خلف العنوان، وخريطة للمدن التي يعملون فيها من الخليج إلى كل أنحاء المملكة، والفعاليات نفسها هي القصة. مع وضع ليلي وصوت، بالعربي والإنجليزي.",
          },
          {
            label: "الآن",
            text: "نموذج لطلب الفعالية (الخدمة والتاريخ والمدينة والجمهور والميزانية)، يصل كل طلب منه إلى الفريق كبريد بأسلوب الموقع.",
          },
        ],
        chips: ["Next.js", "عربي وإنجليزي", "وضع ليلي", "واجهة من الجزيئات", "نموذج طلب فعالية", "رسائل بهوية الموقع"],
      },
      {
        slug: "coffeetalk",
        title: "CoffeeTalk",
        domain: "coffeetalks.co",
        href: "https://coffeetalks.co/ar/",
        ...IMAGES.coffee,
        kind: "موقع إطلاق · تطبيق قهوة بالذكاء الاصطناعي",
        summary: "موقع إطلاق CoffeeTalk، منصة القهوة السعودية المبنية على الذكاء الاصطناعي، قبل وصول التطبيق إلى المتاجر.",
        beats: [
          {
            label: "التحدي",
            text: "التطبيق لم يصل إلى المتاجر بعد، فكان على الموقع أن يُري الناس التطبيق وهو يعمل.",
          },
          {
            label: "ما بنيته",
            text: "جوال يعرض طلبًا من أوله إلى آخره: طلب صوتي لقهوة سعودية بالهيل مع تمر سكري، يُطابَق مع مقهى، ثم يُحضَّر، ثم في الطريق، ثم يصل. ثقافة القهوة السعودية في كل مكان، ومدن من الرياض إلى العُلا، و\"Scroll to stir\"، بالعربي والإنجليزي، ومع صوت.",
          },
          {
            label: "الآن",
            text: "موقع واحد لكل أطراف المنصة: محبو القهوة، والمقاهي والمحامص، والسائقون.",
          },
        ],
        chips: ["عربي وإنجليزي", "عرض متحرك للتطبيق", "تصميم صوتي", "ثقافة القهوة السعودية"],
      },
    ],
  },
};
