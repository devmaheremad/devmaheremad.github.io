// The pages for businesses, one per field (owner, 2026-12-22): what a website does for a restaurant, a café, a clinic...
// They describe what I build on request, in the first person. No client counts, results or prices: none are claimed here.
// "You pay only if you like it" is the owner's own offer (2026-12-22).
import type { Lang } from "@/lib/i18n";

export const FIELD_SLUGS = ["restaurants", "cafes", "sweets", "fast-food", "clinics", "beauty", "gyms", "hotels", "shops"] as const;
export type FieldSlug = (typeof FIELD_SLUGS)[number];

/** The two colours of a field, for each theme. On paper they are deep enough for text (4.5:1 on --bg). */
export const FIELD_COLOURS: Record<FieldSlug, { dark: [string, string]; light: [string, string] }> = {
  restaurants: { dark: ["#ff8a3c", "#ffc857"], light: ["#b23c06", "#8f4a00"] },
  cafes: { dark: ["#e0a868", "#ffe0b5"], light: ["#8a4b14", "#6d4a1f"] },
  sweets: { dark: ["#ff8fb3", "#ffc9a3"], light: ["#b3134f", "#9a3c12"] },
  "fast-food": { dark: ["#ff6b4a", "#ffc53d"], light: ["#c02a0c", "#8f5200"] },
  clinics: { dark: ["#4fe3cf", "#9bd0ff"], light: ["#0a6f63", "#0b5c94"] },
  beauty: { dark: ["#ff8ab5", "#ffd0b8"], light: ["#b01257", "#93401d"] },
  gyms: { dark: ["#ff5a5f", "#ffd23f"], light: ["#bb1622", "#7d5a00"] },
  hotels: { dark: ["#5fd4e6", "#ffc58a"], light: ["#0b6a7c", "#96510b"] },
  shops: { dark: ["#ff8a70", "#a99bff"], light: ["#b8321a", "#5440c9"] },
};

export type FieldContent = {
  /** The field's name, as it stands in lists and links. */
  name: string;
  eyebrow: string;
  h1: readonly [string, string];
  lead: string;
  points: readonly [Point, Point, Point, Point];
  /** The closing look at the scene. */
  scene: string;
  seo: { title: string; description: string };
  /** What the visitor's WhatsApp message already says. */
  message: string;
};
type Point = { title: string; text: string };

const en: Record<FieldSlug, FieldContent> = {
  restaurants: {
    name: "Restaurants",
    eyebrow: "Websites for restaurants",
    h1: ["The eye", "eats first."],
    lead: "I build your restaurant a 3D website in its own style: a menu that makes people hungry, table booking, and orders that reach you on WhatsApp.",
    points: [
      { title: "A menu that sells", text: "Your dishes, photos and prices on one fast page made for phones, instead of a PDF nobody can read." },
      { title: "Orders straight to you", text: "Guests pick their dishes and the full order arrives on your WhatsApp, with no app in between." },
      { title: "Tables booked in seconds", text: "The guest picks the day, the time and how many people, and you get the booking neatly laid out." },
      { title: "Easy to find", text: "Branches, opening hours, the map and a call button in one place, on pages prepared for search engines." },
    ],
    scene: "I drew this grill in code, from the first ember. Your site's opening is made the same way, around your own dishes and colours.",
    seo: { title: "A 3D website for your restaurant", description: "A restaurant website in your own style: a fast menu, table booking and orders on WhatsApp. You see it first, and pay only if you like it." },
    message: "Hello Maher, I saw the restaurants page on your site and I want a website for my restaurant",
  },
  cafes: {
    name: "Cafés",
    eyebrow: "Websites for cafés",
    h1: ["Every cup", "has a story."],
    lead: "I build your café a 3D website with its own mood: the coffee menu, order ahead, and the feeling of the place before anyone walks in.",
    points: [
      { title: "The coffee menu", text: "Drinks, beans and brewing methods, clear and lovely on a phone. A QR code on the table opens it." },
      { title: "Order ahead", text: "Your guest orders on the way and picks it up without waiting." },
      { title: "Beans and gifts", text: "A small shop for your beans, tools and gift boxes, working while the café is closed." },
      { title: "The mood of the place", text: "Your seating, your music evenings and your hours, shown the way they feel." },
    ],
    scene: "I drew this cup in code, down to the swirl in the milk. Your site's opening is made the same way, around your coffee and your place.",
    seo: { title: "A 3D website for your café", description: "A café website with its own mood: the coffee menu, order ahead and a small shop for beans. You see it first, and pay only if you like it." },
    message: "Hello Maher, I saw the cafés page on your site and I want a website for my café",
  },
  sweets: {
    name: "Sweets & bakeries",
    eyebrow: "Websites for sweets and bakeries",
    h1: ["Craved", "at first sight."],
    lead: "I build your bakery or sweet shop a 3D website that shows every piece the way it deserves, and takes cake and gift orders on WhatsApp.",
    points: [
      { title: "Every piece on show", text: "Each item with its photo, sizes and price, so people choose before they arrive." },
      { title: "Cakes made to order", text: "The size, the flavour, the date and the words on the cake: the order reaches you complete, with no long back and forth." },
      { title: "Gift boxes", text: "Boxes for visits, holidays and companies, put together on the site and ordered in one go." },
      { title: "Pickup or delivery", text: "The customer picks the branch and the time, and you prepare it knowing exactly when." },
    ],
    scene: "I drew this cake in code, down to the last drop of chocolate. Your site's opening is made the same way, around what you bake.",
    seo: { title: "A 3D website for your bakery or sweet shop", description: "A website for sweets and bakeries: every item on show, cakes made to order and gift boxes. You see it first, and pay only if you like it." },
    message: "Hello Maher, I saw the sweets page on your site and I want a website for my shop",
  },
  "fast-food": {
    name: "Fast food",
    eyebrow: "Websites for fast food",
    h1: ["Hungry?", "One tap away."],
    lead: "I build your place a 3D website as fast as your kitchen: meals people put together themselves, and orders that reach you on WhatsApp.",
    points: [
      { title: "Build the meal", text: "Extras, size, drink: the customer puts the meal together and sees it change in front of them." },
      { title: "Order in a minute", text: "A few taps on the phone and the order is with you, complete and clear." },
      { title: "Today's offers", text: "Your deals at the top of the page, changed whenever you want." },
      { title: "All your branches", text: "The nearest branch, its hours, the map and a call button." },
    ],
    scene: "I drew this burger in code, sesame seed by sesame seed. Your site's opening is made the same way, around your best seller.",
    seo: { title: "A 3D website for your fast food place", description: "A fast food website: meals people build themselves, quick orders on WhatsApp and all your branches. You see it first, and pay only if you like it." },
    message: "Hello Maher, I saw the fast food page on your site and I want a website for my place",
  },
  clinics: {
    name: "Clinics",
    eyebrow: "Websites for clinics",
    h1: ["Trust starts", "before the visit."],
    lead: "I build your clinic a calm, clear 3D website: who the doctors are, what you treat, and an appointment booked without a phone call.",
    points: [
      { title: "Appointments online", text: "The patient picks the doctor, the day and the time, and the request reaches you laid out and ready to confirm." },
      { title: "Meet the doctors", text: "Each doctor with their photo, specialty and languages, so the patient knows who they will see." },
      { title: "Services in plain words", text: "What each treatment is, how long it takes and how to prepare, without medical jargon." },
      { title: "Reach the right place", text: "The map, the parking, the working hours and one button to call." },
    ],
    scene: "I drew this scene in code, strand by strand. Your site's opening is made the same way, around your specialty and your colours.",
    seo: { title: "A 3D website for your clinic", description: "A calm, clear clinic website: online appointments, the doctors and the services in plain words. You see it first, and pay only if you like it." },
    message: "Hello Maher, I saw the clinics page on your site and I want a website for my clinic",
  },
  beauty: {
    name: "Beauty salons",
    eyebrow: "Websites for beauty salons",
    h1: ["Beauty begins", "with the first look."],
    lead: "I build your salon a 3D website as refined as your work: the services, the looks you made, and booking at any hour.",
    points: [
      { title: "Booking at any hour", text: "The client picks the service, the specialist and the time, even at midnight." },
      { title: "Your work, up close", text: "Looks you have done, sorted by service, large and sharp on every screen." },
      { title: "Packages and brides", text: "Bridal and occasion packages with what each one includes, step by step." },
      { title: "Gift cards", text: "A card someone orders for a person they love, and you honour in the salon." },
    ],
    scene: "I drew this silk in code, fold by fold. Your site's opening is made the same way, in your salon's own style.",
    seo: { title: "A 3D website for your beauty salon", description: "A salon website as refined as your work: services, your looks and booking at any hour. You see it first, and pay only if you like it." },
    message: "Hello Maher, I saw the beauty page on your site and I want a website for my salon",
  },
  gyms: {
    name: "Gyms",
    eyebrow: "Websites for gyms",
    h1: ["Strength", "starts here."],
    lead: "I build your gym a 3D website with your energy: memberships, the class timetable, the coaches, and a first session booked on the spot.",
    points: [
      { title: "Clear memberships", text: "What each membership includes, side by side, and a button to join." },
      { title: "The class timetable", text: "Today's classes and the week's, and a place reserved with one tap." },
      { title: "The coaches", text: "Each coach with their specialty and training style, so newcomers know who to ask for." },
      { title: "The first session", text: "A trial session booked while the motivation is still hot, and the request reaches you at once." },
    ],
    scene: "I drew this iron in code, plate by plate. Your site's opening is made the same way, around your gym and its colours.",
    seo: { title: "A 3D website for your gym", description: "A gym website with your energy: memberships, the class timetable, coaches and trial sessions. You see it first, and pay only if you like it." },
    message: "Hello Maher, I saw the gyms page on your site and I want a website for my gym",
  },
  hotels: {
    name: "Hotels & chalets",
    eyebrow: "Websites for hotels and chalets",
    h1: ["The holiday starts", "on the screen."],
    lead: "I build your hotel or chalet a 3D website that lets guests wander around before they book, and sends the booking request straight to you.",
    points: [
      { title: "A walk around the place", text: "The rooms, the pool and the view, in large photos and a tour the guest moves through." },
      { title: "Requests straight to you", text: "The guest picks the dates and the room, and the request reaches you directly." },
      { title: "Rooms and what they offer", text: "Each room or chalet with its size, its beds and what comes with it, easy to compare." },
      { title: "What is around", text: "The way there, the beach, the restaurants and things to do nearby." },
    ],
    scene: "I drew this island in code, down to the ripples in the pool. Your site's opening is made the same way, around your own place.",
    seo: { title: "A 3D website for your hotel or chalet", description: "A hotel or chalet website guests can wander through, with booking requests straight to you. You see it first, and pay only if you like it." },
    message: "Hello Maher, I saw the hotels page on your site and I want a website for my place",
  },
  shops: {
    name: "Shops",
    eyebrow: "Websites for shops",
    h1: ["A shopfront", "that never closes."],
    lead: "I build your shop a 3D website that shows your products as if they were in the customer's hand, and takes orders day and night.",
    points: [
      { title: "Products, almost in hand", text: "Large photos, the colours and sizes, and 3D for the pieces that deserve it." },
      { title: "A cart that is easy", text: "Choose, add, send: the order reaches you on WhatsApp with everything in it." },
      { title: "Seasons and offers", text: "A front page that changes with your season, and offers people can share." },
      { title: "Branches and contact", text: "Where you are, when you open, and how to ask about a piece before coming." },
    ],
    scene: "I drew this window in code, ribbon by ribbon. Your site's opening is made the same way, around your own products.",
    seo: { title: "A 3D website for your shop", description: "A shop website that shows your products as if in hand and takes orders day and night. You see it first, and pay only if you like it." },
    message: "Hello Maher, I saw the shops page on your site and I want a website for my shop",
  },
};

const ar: Record<FieldSlug, FieldContent> = {
  restaurants: {
    name: "المطاعم",
    eyebrow: "مواقع للمطاعم",
    h1: ["العين تأكل", "قبل الفم."],
    lead: "أبني لمطعمك موقعًا ثلاثي الأبعاد بهويته هو: قائمة تفتح الشهية، وحجز طاولة، وطلبات تصلك على واتساب.",
    points: [
      { title: "قائمة تفتح الشهية", text: "أطباقك بصورها وأسعارها في صفحة سريعة على الجوال، بدل ملف PDF لا يُقرأ." },
      { title: "طلب يصلك مباشرة", text: "يختار الزبون أطباقه ويصلك الطلب كاملًا على واتساب، بلا تطبيق وسيط." },
      { title: "طاولة محجوزة في ثوانٍ", text: "يحدد الضيف اليوم والساعة وعدد الأشخاص، ويصلك الحجز مرتبًا." },
      { title: "يجدونك بسهولة", text: "الفروع وساعات العمل والخريطة وزر الاتصال في مكان واحد، وصفحات مجهزة لمحركات البحث." },
    ],
    scene: "رسمت هذه المشاوي بالكود من أول جمرة. وواجهة موقعك تُبنى بالطريقة نفسها حول أطباقك وألوانك أنت.",
    seo: { title: "موقع ثلاثي الأبعاد لمطعمك", description: "موقع لمطعمك بهويته: قائمة سريعة وحجز طاولة وطلبات على واتساب. تشوفه أولًا، ولا تدفع إلا إذا أعجبك." },
    message: "مرحبا ماهر، شاهدت صفحة المطاعم في موقعك وأريد موقعًا لمطعمي",
  },
  cafes: {
    name: "الكافيهات",
    eyebrow: "مواقع للكافيهات",
    h1: ["لكل فنجان", "حكاية."],
    lead: "أبني للكافيه موقعًا ثلاثي الأبعاد بأجوائه هو: قائمة القهوة، والطلب قبل الوصول، وإحساس المكان قبل أن يدخله أحد.",
    points: [
      { title: "قائمة القهوة", text: "المشروبات والمحاصيل وطرق التحضير، واضحة وجميلة على الجوال، ويفتحها رمز QR على الطاولة." },
      { title: "اطلب قبل أن تصل", text: "يطلب ضيفك وهو في الطريق، ويستلم بلا انتظار." },
      { title: "البن والهدايا", text: "متجر صغير لبنّك وأدواتك وصناديق الهدايا، يعمل حتى والكافيه مغلق." },
      { title: "أجواء المكان", text: "جلساتك وأمسياتك وساعات عملك، تظهر كما يشعر بها من يزورك." },
    ],
    scene: "رسمت هذا الفنجان بالكود حتى دوران الحليب فيه. وواجهة موقعك تُبنى بالطريقة نفسها حول قهوتك ومكانك.",
    seo: { title: "موقع ثلاثي الأبعاد للكافيه", description: "موقع للكافيه بأجوائه: قائمة القهوة والطلب قبل الوصول ومتجر صغير للبن. تشوفه أولًا، ولا تدفع إلا إذا أعجبك." },
    message: "مرحبا ماهر، شاهدت صفحة الكافيهات في موقعك وأريد موقعًا للكافيه",
  },
  sweets: {
    name: "الحلويات والمخابز",
    eyebrow: "مواقع للحلويات والمخابز",
    h1: ["يشتهونها", "من أول نظرة."],
    lead: "أبني لمحلك موقعًا ثلاثي الأبعاد يعرض كل قطعة كما تستحق، ويستقبل طلبات الكيك والهدايا على واتساب.",
    points: [
      { title: "كل صنف في الواجهة", text: "كل صنف بصورته وأحجامه وسعره، فيختار الزبون قبل أن يصل." },
      { title: "كيك حسب الطلب", text: "الحجم والنكهة والتاريخ والعبارة على الكيك: يصلك الطلب كاملًا بلا أخذ ورد طويل." },
      { title: "علب الهدايا", text: "علب للزيارات والأعياد والشركات، يركّبها الزبون في الموقع ويطلبها مرة واحدة." },
      { title: "استلام أو توصيل", text: "يختار الزبون الفرع والوقت، فتجهّز الطلب وأنت تعرف متى يأتي." },
    ],
    scene: "رسمت هذا الكيك بالكود حتى آخر قطرة شوكولاتة. وواجهة موقعك تُبنى بالطريقة نفسها حول ما تصنعه أنت.",
    seo: { title: "موقع ثلاثي الأبعاد لمحل الحلويات أو المخبز", description: "موقع للحلويات والمخابز: كل صنف في الواجهة وكيك حسب الطلب وعلب هدايا. تشوفه أولًا، ولا تدفع إلا إذا أعجبك." },
    message: "مرحبا ماهر، شاهدت صفحة الحلويات في موقعك وأريد موقعًا لمحلي",
  },
  "fast-food": {
    name: "الوجبات السريعة",
    eyebrow: "مواقع للوجبات السريعة",
    h1: ["جوعان؟", "الطلب بلمسة."],
    lead: "أبني لمحلك موقعًا ثلاثي الأبعاد سريعًا مثل مطبخك: وجبات يركّبها الزبون بنفسه، وطلبات تصلك على واتساب.",
    points: [
      { title: "يركّب وجبته بنفسه", text: "الإضافات والحجم والمشروب: يركّب الزبون وجبته ويراها تتغير أمامه." },
      { title: "طلب في دقيقة", text: "لمسات قليلة على الجوال، والطلب عندك كاملًا وواضحًا." },
      { title: "عروض اليوم", text: "عروضك في أعلى الصفحة، تتغير متى أردت." },
      { title: "كل فروعك", text: "أقرب فرع وساعات عمله والخريطة وزر الاتصال." },
    ],
    scene: "رسمت هذا البرغر بالكود سمسمة سمسمة. وواجهة موقعك تُبنى بالطريقة نفسها حول أكثر وجباتك طلبًا.",
    seo: { title: "موقع ثلاثي الأبعاد لمحل الوجبات السريعة", description: "موقع للوجبات السريعة: وجبات يركّبها الزبون وطلبات على واتساب وكل فروعك. تشوفه أولًا، ولا تدفع إلا إذا أعجبك." },
    message: "مرحبا ماهر، شاهدت صفحة الوجبات السريعة في موقعك وأريد موقعًا لمحلي",
  },
  clinics: {
    name: "العيادات",
    eyebrow: "مواقع للعيادات",
    h1: ["الثقة تبدأ", "قبل الموعد."],
    lead: "أبني لعيادتك موقعًا ثلاثي الأبعاد هادئًا وواضحًا: من هم الأطباء، وماذا تعالج، وموعد يُحجز بلا مكالمة.",
    points: [
      { title: "موعد من الموقع", text: "يختار المريض الطبيب واليوم والساعة، ويصلك الطلب مرتبًا وجاهزًا للتأكيد." },
      { title: "تعرّف على الأطباء", text: "كل طبيب بصورته وتخصصه ولغاته، فيعرف المريض من سيقابل." },
      { title: "خدمات بكلام واضح", text: "ما هو كل علاج وكم يستغرق وكيف يستعد له المريض، بلا مصطلحات معقدة." },
      { title: "الوصول بسهولة", text: "الخريطة والمواقف وساعات العمل وزر واحد للاتصال." },
    ],
    scene: "رسمت هذا المشهد بالكود خيطًا خيطًا. وواجهة موقعك تُبنى بالطريقة نفسها حول تخصصك وألوان عيادتك.",
    seo: { title: "موقع ثلاثي الأبعاد لعيادتك", description: "موقع هادئ وواضح لعيادتك: حجز مواعيد والأطباء والخدمات بكلام مفهوم. تشوفه أولًا، ولا تدفع إلا إذا أعجبك." },
    message: "مرحبا ماهر، شاهدت صفحة العيادات في موقعك وأريد موقعًا لعيادتي",
  },
  beauty: {
    name: "صالونات التجميل",
    eyebrow: "مواقع لصالونات التجميل",
    h1: ["الجمال يبدأ", "من أول نظرة."],
    lead: "أبني لصالونك موقعًا ثلاثي الأبعاد أنيقًا مثل شغلك: الخدمات، وإطلالات من عملك، وحجز في أي ساعة.",
    points: [
      { title: "حجز في أي ساعة", text: "تختار العميلة الخدمة والأخصائية والوقت، حتى في منتصف الليل." },
      { title: "شغلك عن قرب", text: "إطلالات من عملك مرتبة حسب الخدمة، كبيرة وواضحة على كل شاشة." },
      { title: "باقات العرائس والمناسبات", text: "كل باقة وما تشمله خطوة خطوة." },
      { title: "بطاقات الهدايا", text: "بطاقة تطلبها لمن تحب، وتُستخدم عندك في الصالون." },
    ],
    scene: "رسمت هذا الحرير بالكود طيّة طيّة. وواجهة موقعك تُبنى بالطريقة نفسها بأسلوب صالونك.",
    seo: { title: "موقع ثلاثي الأبعاد لصالون التجميل", description: "موقع لصالونك أنيق مثل شغلك: الخدمات وإطلالاتك وحجز في أي ساعة. تشوفه أولًا، ولا تدفع إلا إذا أعجبك." },
    message: "مرحبا ماهر، شاهدت صفحة صالونات التجميل في موقعك وأريد موقعًا لصالوني",
  },
  gyms: {
    name: "النوادي الرياضية",
    eyebrow: "مواقع للنوادي الرياضية",
    h1: ["القوة", "تبدأ من هنا."],
    lead: "أبني لناديك موقعًا ثلاثي الأبعاد بطاقتك: الاشتراكات، وجدول الحصص، والمدربون، وأول حصة تُحجز في لحظتها.",
    points: [
      { title: "اشتراكات واضحة", text: "ما يشمله كل اشتراك، جنبًا إلى جنب، وزر للانضمام." },
      { title: "جدول الحصص", text: "حصص اليوم والأسبوع، ومكان محجوز بلمسة." },
      { title: "المدربون", text: "كل مدرب وتخصصه وأسلوبه، فيعرف المشترك الجديد من يطلب." },
      { title: "الحصة الأولى", text: "حصة تجريبية تُحجز والحماس في أوله، ويصلك الطلب فورًا." },
    ],
    scene: "رسمت هذا الحديد بالكود قرصًا قرصًا. وواجهة موقعك تُبنى بالطريقة نفسها حول ناديك وألوانه.",
    seo: { title: "موقع ثلاثي الأبعاد لناديك الرياضي", description: "موقع لناديك بطاقته: الاشتراكات وجدول الحصص والمدربون وحصة تجريبية. تشوفه أولًا، ولا تدفع إلا إذا أعجبك." },
    message: "مرحبا ماهر، شاهدت صفحة النوادي الرياضية في موقعك وأريد موقعًا للنادي",
  },
  hotels: {
    name: "الفنادق والشاليهات",
    eyebrow: "مواقع للفنادق والشاليهات",
    h1: ["الإجازة تبدأ", "من الشاشة."],
    lead: "أبني لفندقك أو الشاليه موقعًا ثلاثي الأبعاد يتجول فيه الضيف قبل أن يحجز، ويصلك طلب الحجز مباشرة.",
    points: [
      { title: "جولة في المكان", text: "الغرف والمسبح والإطلالة، بصور كبيرة وجولة يتحرك فيها الضيف." },
      { title: "طلبات تصلك مباشرة", text: "يختار الضيف التواريخ والغرفة، ويصلك الطلب أنت مباشرة." },
      { title: "الغرف وما فيها", text: "كل غرفة أو شاليه بمساحته وأسرّته وما يأتي معه، والمقارنة سهلة." },
      { title: "ما حول المكان", text: "الطريق والبحر والمطاعم وما يمكن فعله بالقرب منك." },
    ],
    scene: "رسمت هذه الجزيرة بالكود حتى تموّج الماء في المسبح. وواجهة موقعك تُبنى بالطريقة نفسها حول مكانك أنت.",
    seo: { title: "موقع ثلاثي الأبعاد لفندقك أو الشاليه", description: "موقع يتجول فيه الضيف قبل أن يحجز، وطلبات الحجز تصلك مباشرة. تشوفه أولًا، ولا تدفع إلا إذا أعجبك." },
    message: "مرحبا ماهر، شاهدت صفحة الفنادق والشاليهات في موقعك وأريد موقعًا لمكاني",
  },
  shops: {
    name: "المتاجر",
    eyebrow: "مواقع للمتاجر",
    h1: ["واجهة محلك", "لا تُغلق."],
    lead: "أبني لمتجرك موقعًا ثلاثي الأبعاد يعرض منتجاتك كأنها في يد الزبون، ويستقبل الطلبات ليلًا ونهارًا.",
    points: [
      { title: "منتجات كأنها في اليد", text: "صور كبيرة وألوان ومقاسات، وعرض ثلاثي الأبعاد للقطع التي تستحق." },
      { title: "سلة سهلة", text: "يختار ويضيف ويرسل، ويصلك الطلب على واتساب وفيه كل شيء." },
      { title: "مواسم وعروض", text: "واجهة تتغير مع موسمك، وعروض يشاركها الناس." },
      { title: "الفروع والتواصل", text: "أين أنت ومتى تفتح، وكيف يسأل الزبون عن قطعة قبل أن يأتي." },
    ],
    scene: "رسمت هذه الواجهة بالكود شريطة شريطة. وواجهة موقعك تُبنى بالطريقة نفسها حول منتجاتك أنت.",
    seo: { title: "موقع ثلاثي الأبعاد لمتجرك", description: "موقع يعرض منتجاتك كأنها في اليد ويستقبل الطلبات ليلًا ونهارًا. تشوفه أولًا، ولا تدفع إلا إذا أعجبك." },
    message: "مرحبا ماهر، شاهدت صفحة المتاجر في موقعك وأريد موقعًا لمتجري",
  },
};

export const fields: Record<Lang, Record<FieldSlug, FieldContent>> = { en, ar };

/** This year's sites (owner, 2026-12-22), shown as moving captures without names or links: the visitor is to write to me. */
export const FIELD_WORKS = [
  { image: "/work/coffeetalk.webp", width: 1080, height: 3456, en: "A coffee platform", ar: "منصة للقهوة" },
  { image: "/work/sailors-ai.webp", width: 1080, height: 4851, en: "A technology company", ar: "شركة تقنية" },
  { image: "/work/sailors-art.webp", width: 1080, height: 5250, en: "An events company", ar: "شركة فعاليات" },
] as const;

/** Words shared by every field page and by the page that lists them. */
export const fieldsUi = {
  en: {
    businesses: "For businesses",
    write: "Message me on WhatsApp",
    look: "See what it holds",
    chapter: "What your site gets",
    hold: "Pause the motion",
    play: "Play the motion",
    sceneTitle: ["Your site can", "open like this."],
    workLabel: "Recent work",
    workTitle: ["Sites I built,", "live today."],
    workLead: "Each one has its own character. Yours will too.",
    stepsLabel: "How it goes",
    stepsTitle: ["You see it first.", "Then you decide."],
    steps: [
      { title: "Send me your place", text: "A WhatsApp message with its name or its Instagram page is enough to start." },
      { title: "I design your site", text: "In your place's own style, with its menu, photos and colours." },
      { title: "You see it, then decide", text: "If you do not like it, you pay nothing." },
    ],
    ctaTitle: ["Send me the name", "of your place."],
    ctaText: "I read every message myself and answer it myself.",
    orMail: "Or by e-mail",
    others: "Other fields",
    shot: (kind: string) => `The website of ${kind.replace(/^An? /, (a) => a.toLowerCase())}, scrolling from top to bottom`,
    all: "All fields",
    index: {
      eyebrow: "Websites for businesses",
      h1: ["A site worthy", "of your place."],
      lead: "Pick your field and see how your website can look and move.",
      title: "3D websites for businesses",
      description: "3D websites for restaurants, cafés, sweet shops, clinics, salons, gyms, hotels and shops. You see yours first, and pay only if you like it.",
      message: "Hello Maher, I saw your site and I want a website for my business",
      open: "Open",
    },
  },
  ar: {
    businesses: "مواقع للأعمال",
    write: "راسلني على واتساب",
    look: "شاهد ماذا يحتوي",
    chapter: "ماذا يحتوي موقعك",
    hold: "أوقف الحركة",
    play: "شغّل الحركة",
    sceneTitle: ["هكذا يمكن", "أن يفتح موقعك."],
    workLabel: "من أحدث أعمالي",
    workTitle: ["مواقع بنيتها،", "وتعمل اليوم."],
    workLead: "لكل واحد منها شخصيته، ولموقعك شخصيته أيضًا.",
    stepsLabel: "كيف يتم العمل",
    stepsTitle: ["تشوف أولًا.", "ثم تقرر."],
    steps: [
      { title: "أرسل لي اسم مكانك", text: "رسالة واتساب فيها الاسم أو صفحة إنستغرام تكفي للبداية." },
      { title: "أصمم موقعك", text: "بأسلوب مكانك أنت، بقائمته وصوره وألوانه." },
      { title: "تشوفه ثم تقرر", text: "إذا لم يعجبك لا تدفع شيئًا." },
    ],
    ctaTitle: ["أرسل لي", "اسم مكانك."],
    ctaText: "أقرأ كل رسالة بنفسي وأرد عليها بنفسي.",
    orMail: "أو على البريد",
    others: "مجالات أخرى",
    shot: (kind: string) => `موقع ${kind} من أعلاه إلى أسفله`,
    all: "كل المجالات",
    index: {
      eyebrow: "مواقع للأعمال",
      h1: ["موقع يليق", "بمكانك."],
      lead: "اختر مجالك وشاهد كيف يمكن أن يظهر موقعك ويتحرك.",
      title: "مواقع ثلاثية الأبعاد للأعمال",
      description: "مواقع ثلاثية الأبعاد للمطاعم والكافيهات والحلويات والعيادات والصالونات والنوادي والفنادق والمتاجر. تشوف موقعك أولًا، ولا تدفع إلا إذا أعجبك.",
      message: "مرحبا ماهر، شاهدت موقعك وأريد موقعًا لعملي",
      open: "افتح",
    },
  },
} as const;
