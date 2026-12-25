import type { BadgeItem, GrammarCard, SectionDefinition, SkillTrack, UnitDefinition } from '@/src/types';

export const SECTIONS: SectionDefinition[] = [
  { id: 1, titleAr: 'القسم 1: الأساسيات اليومية', cefrRange: 'A1', color: '#58CC02', edgeColor: '#58A700' },
  { id: 2, titleAr: 'القسم 2: التواصل والحياة', cefrRange: 'A1–A2', color: '#1CB0F6', edgeColor: '#1899D6' },
  { id: 3, titleAr: 'القسم 3: العمل والسفر', cefrRange: 'A2–B1', color: '#CE82FF', edgeColor: '#A55EDB' },
  { id: 4, titleAr: 'القسم 4: الطلاقة والمصطلحات', cefrRange: 'B1–B2', color: '#FF9600', edgeColor: '#CC7700' },
  { id: 5, titleAr: 'القسم 5: المسارات التخصصية', cefrRange: 'B1–C1', color: '#FF4B4B', edgeColor: '#D33131' },
  { id: 6, titleAr: 'القسم 6: الإتقان والاختبارات الدولية', cefrRange: 'B2–C2', color: '#FFC800', edgeColor: '#D9A700' },
];

export const TRACK_LABELS: Record<SkillTrack, { titleAr: string; subtitleAr: string; color: string }> = {
  general: { titleAr: 'المسار العام', subtitleAr: 'تواصل يومي شامل', color: '#58CC02' },
  medical: { titleAr: 'الإنجليزية الطبية', subtitleAr: 'مصطلحات العيادة والمستشفى', color: '#FF4B4B' },
  engineering: { titleAr: 'الإنجليزية الهندسية', subtitleAr: 'التقنية والتصميم والمشاريع', color: '#1CB0F6' },
  business: { titleAr: 'الإنجليزية للأعمال', subtitleAr: 'اجتماعات وبريد وتفاوض', color: '#CE82FF' },
  ielts: { titleAr: 'تحضير IELTS / TOEFL', subtitleAr: 'قراءة وكتابة ومحادثة أكاديمية', color: '#FFC800' },
  travel: { titleAr: 'السفر والمطارات', subtitleAr: 'فنادق ومطاعم واتجاهات', color: '#FF9600' },
  phrasal: { titleAr: 'الأفعال المركبة', subtitleAr: 'Phrasal Verbs الأساسية', color: '#1CB0F6' },
  idioms: { titleAr: 'المصطلحات والعامية', subtitleAr: 'تحدث بطبيعية كالأمريكيين', color: '#CE82FF' },
};

export const UNITS: UnitDefinition[] = [
  // Section 1
  { id: 'u1', sectionId: 1, titleAr: 'التحيات والتعارف', subtitleAr: 'ابدأ محادثتك الأولى بثقة', track: 'general', color: '#58CC02', edgeColor: '#58A700', kind: 'lesson', cefr: 'A1', xpReward: 30, descriptionAr: 'التحيات اليومية، تقديم النفس، والأدب الأساسي.', lessonsCount: 5 },
  { id: 'u2', sectionId: 1, titleAr: 'الأسرة والأشخاص', subtitleAr: 'الضمائر وأفراد العائلة', track: 'general', color: '#58CC02', edgeColor: '#58A700', kind: 'lesson', cefr: 'A1', xpReward: 35, descriptionAr: 'وصف العائلة واستخدام I / you / he / she مع am/is/are.', lessonsCount: 5 },
  { id: 'u3', sectionId: 1, titleAr: 'الطعام والمقاهي', subtitleAr: 'اطلب وجبتك وقهوتك', track: 'general', color: '#58CC02', edgeColor: '#58A700', kind: 'lesson', cefr: 'A1', xpReward: 35, descriptionAr: 'أسماء المأكولات والمشروبات وعبارات الطلب المهذبة.', lessonsCount: 5 },
  { id: 'u4', sectionId: 1, titleAr: 'الأرقام والوقت', subtitleAr: 'الساعات والأيام والمواعيد', track: 'general', color: '#58CC02', edgeColor: '#58A700', kind: 'review', cefr: 'A1', xpReward: 40, descriptionAr: 'قراءة الساعة، أيام الأسبوع، والأرقام اليومية.', lessonsCount: 5 },
  { id: 'u5', sectionId: 1, titleAr: 'تحدي الزعيم الأول', subtitleAr: 'اختبر أساسيات القسم الأول', track: 'general', color: '#FF4B4B', edgeColor: '#D33131', kind: 'boss', cefr: 'A1', xpReward: 60, descriptionAr: 'جولة شاملة في التحيات والأسرة والطعام والوقت.', lessonsCount: 6 },

  // Section 2
  { id: 'u6', sectionId: 2, titleAr: 'الروتين اليومي', subtitleAr: 'المضارع البسيط بعفوية', track: 'general', color: '#1CB0F6', edgeColor: '#1899D6', kind: 'lesson', cefr: 'A1', xpReward: 35, descriptionAr: 'التحدث عن يومك وعاداتك الصباحية والمسائية.', lessonsCount: 5 },
  { id: 'u7', sectionId: 2, titleAr: 'المنزل والمدينة', subtitleAr: 'الأماكن وأحرف الجر', track: 'general', color: '#1CB0F6', edgeColor: '#1899D6', kind: 'lesson', cefr: 'A2', xpReward: 40, descriptionAr: 'استخدام in / on / at ووصف الغرف والأماكن.', lessonsCount: 5 },
  { id: 'u8', sectionId: 2, titleAr: 'التسوق والملابس', subtitleAr: 'الأسعار والألوان والمقاسات', track: 'general', color: '#1CB0F6', edgeColor: '#1899D6', kind: 'lesson', cefr: 'A2', xpReward: 40, descriptionAr: 'السؤال عن السعر والخصم واختيار المقاس المناسب.', lessonsCount: 5 },
  { id: 'u9', sectionId: 2, titleAr: 'الطقس والمواسم', subtitleAr: 'الحديث عن الجو والمناخ', track: 'general', color: '#1CB0F6', edgeColor: '#1899D6', kind: 'story', cefr: 'A2', xpReward: 45, descriptionAr: 'مفردات الفصول والطقس بأسلوب قصصي لطيف.', lessonsCount: 5 },
  { id: 'u10', sectionId: 2, titleAr: 'الذكريات والماضي', subtitleAr: 'احكِ ما حدث بالأمس', track: 'general', color: '#CE82FF', edgeColor: '#A55EDB', kind: 'legendary', cefr: 'A2', xpReward: 70, descriptionAr: 'الماضي البسيط والأفعال الشاذة الأكثر شيوعًا.', lessonsCount: 6 },

  // Section 3
  { id: 'u11', sectionId: 3, titleAr: 'المطار والجوازات', subtitleAr: 'سافر بثقة حول العالم', track: 'travel', color: '#FF9600', edgeColor: '#CC7700', kind: 'lesson', cefr: 'A2', xpReward: 40, descriptionAr: 'تسجيل الأمتعة، البوابات، وأسئلة الجوازات.', lessonsCount: 5 },
  { id: 'u12', sectionId: 3, titleAr: 'الفنادق والاتجاهات', subtitleAr: 'الحجز وطلب المساعدة', track: 'travel', color: '#FF9600', edgeColor: '#CC7700', kind: 'lesson', cefr: 'A2', xpReward: 40, descriptionAr: 'تسجيل الدخول، الشكاوى اللطيفة، ووصف الطريق.', lessonsCount: 5 },
  { id: 'u13', sectionId: 3, titleAr: 'مكتب العمل والمقابلات', subtitleAr: 'عرّف بمهاراتك باحتراف', track: 'business', color: '#CE82FF', edgeColor: '#A55EDB', kind: 'lesson', cefr: 'B1', xpReward: 45, descriptionAr: 'أسئلة المقابلات الشخصية والمسميات الوظيفية.', lessonsCount: 5 },
  { id: 'u14', sectionId: 3, titleAr: 'الاجتماعات والإيميلات', subtitleAr: 'تواصل مهني أنيق', track: 'business', color: '#CE82FF', edgeColor: '#A55EDB', kind: 'lesson', cefr: 'B1', xpReward: 45, descriptionAr: 'افتتاح الإيميلات، تأجيل المواعيد، والرد الرسمي.', lessonsCount: 5 },
  { id: 'u15', sectionId: 3, titleAr: 'زعيم العمل والسفر', subtitleAr: 'مواقف متقدمة ومفاجئة', track: 'business', color: '#FF4B4B', edgeColor: '#D33131', kind: 'boss', cefr: 'B1', xpReward: 75, descriptionAr: 'اختبار سريع يمزج السفر والمفاوضات والمقابلات.', lessonsCount: 6 },

  // Section 4
  { id: 'u16', sectionId: 4, titleAr: 'الأفعال المركبة 1', subtitleAr: 'أفعال الحياة اليومية', track: 'phrasal', color: '#1CB0F6', edgeColor: '#1899D6', kind: 'lesson', cefr: 'B1', xpReward: 45, descriptionAr: 'مثل wake up, give up, look for, put off.', lessonsCount: 5 },
  { id: 'u17', sectionId: 4, titleAr: 'الأفعال المركبة 2', subtitleAr: 'أفعال العمل والتركيز', track: 'phrasal', color: '#1CB0F6', edgeColor: '#1899D6', kind: 'lesson', cefr: 'B2', xpReward: 50, descriptionAr: 'مثل carry out, figure out, bring up, run out.', lessonsCount: 5 },
  { id: 'u18', sectionId: 4, titleAr: 'التعابير الاصطلاحية', subtitleAr: 'تحدث بلغة أهلها', track: 'idioms', color: '#CE82FF', edgeColor: '#A55EDB', kind: 'lesson', cefr: 'B2', xpReward: 50, descriptionAr: 'مثل piece of cake, break a leg, under the weather.', lessonsCount: 5 },
  { id: 'u19', sectionId: 4, titleAr: 'إبداء الرأي والنقاش', subtitleAr: 'أدوات الربط والإقناع', track: 'general', color: '#FF9600', edgeColor: '#CC7700', kind: 'review', cefr: 'B2', xpReward: 55, descriptionAr: 'however, therefore, in my opinion, on the other hand.', lessonsCount: 5 },
  { id: 'u20', sectionId: 4, titleAr: 'أسطورة الطلاقة', subtitleAr: 'اختبار B2 التنافسي', track: 'idioms', color: '#FFC800', edgeColor: '#D9A700', kind: 'legendary', cefr: 'B2', xpReward: 85, descriptionAr: 'أقوى جمل المحادثة والمصطلحات اليومية.', lessonsCount: 6 },

  // Section 5
  { id: 'u21', sectionId: 5, titleAr: 'العيادة والتشخيص', subtitleAr: 'الإنجليزية الطبية 1', track: 'medical', color: '#FF4B4B', edgeColor: '#D33131', kind: 'lesson', cefr: 'B1', xpReward: 50, descriptionAr: 'الأعراض، التاريخ المرضي، ووصف الألم.', lessonsCount: 5 },
  { id: 'u22', sectionId: 5, titleAr: 'الطوارئ والأدوية', subtitleAr: 'الإنجليزية الطبية 2', track: 'medical', color: '#FF4B4B', edgeColor: '#D33131', kind: 'lesson', cefr: 'B2', xpReward: 55, descriptionAr: 'الجرعات، الحساسية الدوائية، والتواصل مع المريض.', lessonsCount: 5 },
  { id: 'u23', sectionId: 5, titleAr: 'الموقع والتصميم', subtitleAr: 'الإنجليزية الهندسية 1', track: 'engineering', color: '#1CB0F6', edgeColor: '#1899D6', kind: 'lesson', cefr: 'B1', xpReward: 50, descriptionAr: 'المخططات، السلامة المهنية، والمواصفات الفنية.', lessonsCount: 5 },
  { id: 'u24', sectionId: 5, titleAr: 'الأنظمة والبرمجيات', subtitleAr: 'الإنجليزية الهندسية 2', track: 'engineering', color: '#1CB0F6', edgeColor: '#1899D6', kind: 'lesson', cefr: 'B2', xpReward: 55, descriptionAr: 'الاختبار، الصيانة، وحل الأعطال التقنية.', lessonsCount: 5 },
  { id: 'u25', sectionId: 5, titleAr: 'التفاوض وخدمة العملاء', subtitleAr: 'مهارات الإقناع التجاري', track: 'business', color: '#CE82FF', edgeColor: '#A55EDB', kind: 'boss', cefr: 'B2', xpReward: 75, descriptionAr: 'حل الخلافات وتقديم العروض والصفقات.', lessonsCount: 6 },

  // Section 6
  { id: 'u26', sectionId: 6, titleAr: 'IELTS الاستماع والقراءة', subtitleAr: 'مرادفات وأفكار رئيسية', track: 'ielts', color: '#FFC800', edgeColor: '#D9A700', kind: 'lesson', cefr: 'B2', xpReward: 55, descriptionAr: 'التعرف على الترادف واستخراج المعلومة الدقيقة.', lessonsCount: 5 },
  { id: 'u27', sectionId: 6, titleAr: 'IELTS الكتابة الأكاديمية', subtitleAr: 'المقدمة والخاتمة والربط', track: 'ielts', color: '#FFC800', edgeColor: '#D9A700', kind: 'lesson', cefr: 'C1', xpReward: 60, descriptionAr: 'مصطلحات Task 1 و Task 2 الأكاديمية.', lessonsCount: 5 },
  { id: 'u28', sectionId: 6, titleAr: 'مقارنة اللهجات', subtitleAr: 'الأمريكية والبريطانية والأسترالية', track: 'general', color: '#58CC02', edgeColor: '#58A700', kind: 'review', cefr: 'B2', xpReward: 55, descriptionAr: 'elevator/lift و apartment/flat والفروق الصوتية.', lessonsCount: 5 },
  { id: 'u29', sectionId: 6, titleAr: 'الأخطاء العربية الشائعة', subtitleAr: 'تخلص منها للأبد', track: 'general', color: '#FF9600', edgeColor: '#CC7700', kind: 'review', cefr: 'B2', xpReward: 60, descriptionAr: 'I agree مع لا للـ am، الفرق بين make و do.', lessonsCount: 5 },
  { id: 'u30', sectionId: 6, titleAr: 'تتويج المستوى المتقدم', subtitleAr: 'الاختبار النهائي الشامل', track: 'ielts', color: '#CE82FF', edgeColor: '#A55EDB', kind: 'legendary', cefr: 'C1', xpReward: 100, descriptionAr: 'احصد الشارة الذهبية وشهادة الإتمام!', lessonsCount: 6 },
];

export const BADGES: BadgeItem[] = [
  { id: 'first_step', titleAr: 'الخطوة الأولى', descriptionAr: 'بدأت رحلتك في تعلّم الإنجليزية', icon: '🌱', color: '#58CC02', requirement: 1 },
  { id: 'rising_star', titleAr: 'نجم صاعد', descriptionAr: 'أكملت 3 وحدات تعليمية', icon: '⭐', color: '#FFC800', requirement: 3 },
  { id: 'scholar', titleAr: 'باحث مثابر', descriptionAr: 'أكملت 10 وحدات تعليمية', icon: '🎓', color: '#1CB0F6', requirement: 10 },
  { id: 'xp_500', titleAr: 'جامع النقاط', descriptionAr: 'وصلت إلى 500 نقطة XP', icon: '⚡', color: '#FF9600', requirement: 500 },
  { id: 'xp_1500', titleAr: 'بطل الخبرة', descriptionAr: 'وصلت إلى 1500 نقطة XP', icon: '🏆', color: '#FFC800', requirement: 1500 },
  { id: 'streak_7', titleAr: 'أسبوع كامل', descriptionAr: 'حافظت على سلسلة 7 أيام', icon: '🔥', color: '#FF9600', requirement: 7 },
  { id: 'streak_30', titleAr: 'شهر من الالتزام', descriptionAr: 'حافظت على سلسلة 30 يومًا', icon: '👑', color: '#CE82FF', requirement: 30 },
  { id: 'legend_one', titleAr: 'أسطوري', descriptionAr: 'أنهيت تحديًا أسطوريًا', icon: '💎', color: '#1CB0F6', requirement: 1 },
];

export const GRAMMAR_CARDS: GrammarCard[] = [
  { id: 'card-tobe', titleAr: 'فعل الكينونة (to be)', ruleEn: 'I am · He/She/It is · We/You/They are', rarity: 'common', unlocked: true },
  { id: 'card-present', titleAr: 'المضارع البسيط', ruleEn: 'Add -s/-es with he, she, it (He works)', rarity: 'common', unlocked: false },
  { id: 'card-past', titleAr: 'الماضي البسيط', ruleEn: 'Regular +ed · Irregular (go → went)', rarity: 'rare', unlocked: false },
  { id: 'card-modals', titleAr: 'الأفعال الناقصة', ruleEn: 'Can / Should / Must + base verb', rarity: 'rare', unlocked: false },
  { id: 'card-preps', titleAr: 'أحرف الجر الزمنية', ruleEn: 'AT time · ON days · IN months/years', rarity: 'legendary', unlocked: false },
  { id: 'card-phrasal', titleAr: 'الأفعال المركبة', ruleEn: 'Verb + preposition changes meaning', rarity: 'legendary', unlocked: false },
];

export const ARABIC_COGNATES = [
  { en: 'Sugar', ar: 'سُكَّر', origin: 'مشتقة من العربية', translit: 'شوغر' },
  { en: 'Cotton', ar: 'قُطْن', origin: 'مشتقة من العربية', translit: 'كوتون' },
  { en: 'Coffee', ar: 'قَهْوَة', origin: 'مشتقة من العربية', translit: 'كوفي' },
  { en: 'Algebra', ar: 'الجَبْر', origin: 'مشتقة من العربية', translit: 'آلجبرا' },
  { en: 'Algorithm', ar: 'الخوارزمي', origin: 'نسبةً إلى العالم الخوارزمي', translit: 'ألغوريثم' },
  { en: 'Lemon', ar: 'لَيْمُون', origin: 'مشتقة من العربية', translit: 'ليمون' },
  { en: 'Saffron', ar: 'زَعْفَرَان', origin: 'مشتقة من العربية', translit: 'سافرون' },
  { en: 'Magazine', ar: 'مَخْزَن', origin: 'مشتقة من العربية', translit: 'ماغازين' },
  { en: 'Admiral', ar: 'أمير البحر', origin: 'مشتقة من العربية', translit: 'أدميرال' },
  { en: 'Chemistry', ar: 'الكيمياء', origin: 'مشتقة من العربية', translit: 'كيميستري' },
];

export const COMMON_ARABIC_ERRORS = [
  { wrong: 'I am agree with you', right: 'I agree with you', whyAr: 'agree فعل أساسي وليس صفة، فلا نستخدم معه am.' },
  { wrong: 'She don’t like tea', right: 'She doesn’t like tea', whyAr: 'مع he / she / it نستخدم doesn’t وليس don’t.' },
  { wrong: 'He is married with Sara', right: 'He is married to Sara', whyAr: 'الصفة married تأخذ حرف الجر to وليس with.' },
  { wrong: 'I went to home', right: 'I went home', whyAr: 'كلمة home هنا ظرف مكان ولا تأخذ حرف الجر to.' },
  { wrong: 'Can you make me a favor?', right: 'Can you do me a favor?', whyAr: 'المتلازمة الصحيحة هي do a favor وليست make.' },
  { wrong: 'I am studying since two hours', right: 'I have been studying for two hours', whyAr: 'نستخدم for مع المدة الزمنية (two hours) وsince مع نقطة البداية.' },
  { wrong: 'It depend on you', right: 'It depends on you', whyAr: 'لا تنسَ إضافة s المضارع البسيط مع It / He / She.' },
  { wrong: 'I’m boring in class', right: 'I’m bored in class', whyAr: 'bored تصف شعورك أنت (مملول)، أما boring فتصف ما يسبب الملل.' },
];

export const DIALECT_COMPARISON = [
  { conceptAr: 'المصعد', us: 'Elevator', uk: 'Lift', au: 'Lift' },
  { conceptAr: 'الشقة', us: 'Apartment', uk: 'Flat', au: 'Unit / Flat' },
  { conceptAr: 'إجازة', us: 'Vacation', uk: 'Holiday', au: 'Holiday' },
  { conceptAr: 'بطاطس مقلية', us: 'French fries', uk: 'Chips', au: 'Hot chips' },
  { conceptAr: 'طابور', us: 'Line', uk: 'Queue', au: 'Queue' },
  { conceptAr: 'كرة القدم', us: 'Soccer', uk: 'Football', au: 'Soccer / Footy' },
  { conceptAr: 'الحلوى', us: 'Candy', uk: 'Sweets', au: 'Lollies' },
  { conceptAr: 'الشاحنة', us: 'Truck', uk: 'Lorry', au: 'Truck' },
];
