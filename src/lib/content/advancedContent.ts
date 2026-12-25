export interface FeatureCatalogItem {
  id: number;
  category: string;
  name: string;
  howItWorks: string;
  explanation: string;
  route: string;
}

export const DISCRIMINATION_PAIRS = [
  {
    pair: 'Affect vs Effect',
    a: { word: 'affect', meaningAr: 'يؤثر على (فعل)', example: 'Sleep affects your memory.' },
    b: { word: 'effect', meaningAr: 'تأثير / نتيجة (اسم)', example: 'Coffee has a quick effect.' },
    quiz: 'Stress can negatively ___ your focus.',
    answer: 'affect',
    options: ['affect', 'effect'],
  },
  {
    pair: 'Their / There / They’re',
    a: { word: 'their', meaningAr: 'ملكية (لهم)', example: 'This is their house.' },
    b: { word: 'there', meaningAr: 'هناك (مكان)', example: 'Put the bag over there.' },
    quiz: '___ going to arrive in five minutes.',
    answer: "They're",
    options: ['Their', 'There', "They're"],
  },
  {
    pair: 'Accept vs Except',
    a: { word: 'accept', meaningAr: 'يقبل / يوافق', example: 'Please accept my apology.' },
    b: { word: 'except', meaningAr: 'باستثناء', example: 'Everyone came except Omar.' },
    quiz: 'I love all fruits ___ mango.',
    answer: 'except',
    options: ['accept', 'except'],
  },
  {
    pair: 'Lose vs Loose',
    a: { word: 'lose', meaningAr: 'يخسر / يفقد', example: 'Do not lose your keys.' },
    b: { word: 'loose', meaningAr: 'فضفاض / غير مشدود', example: 'This shirt is too loose.' },
    quiz: 'Be careful not to ___ your passport.',
    answer: 'lose',
    options: ['lose', 'loose'],
  },
  {
    pair: 'Advice vs Advise',
    a: { word: 'advice', meaningAr: 'نصيحة (اسم)', example: 'Thank you for the advice.' },
    b: { word: 'advise', meaningAr: 'ينصح (فعل)', example: 'Doctors advise daily walks.' },
    quiz: 'She gave me great ___ before the exam.',
    answer: 'advice',
    options: ['advice', 'advise'],
  },
];

export const PHONEME_DRILLS = [
  { symbol: '/θ/', nameAr: 'صوت الثاء المهموس', words: ['Think', 'Three', 'Thank'], contrast: 'Sink', tipAr: 'ضع طرف لسانك بلطف بين الأسنان الأمامية وأخرج الهواء دون اهتزاز.' },
  { symbol: '/ð/', nameAr: 'صوت الذال المجهور', words: ['This', 'Mother', 'Breathe'], contrast: 'Dis', tipAr: 'نفس موضع اللسان للصوت /θ/ لكن مع اهتزاز الحبال الصوتية.' },
  { symbol: '/p/', nameAr: 'صوت الباء المهموسة', words: ['Paper', 'Park', 'Apple'], contrast: 'Baber', tipAr: 'اضغط الشفتين وأطلق دفعة هواء خفيفة تميزه عن حرف /b/.' },
  { symbol: '/v/', nameAr: 'صوت V المجهور', words: ['Very', 'Voice', 'Travel'], contrast: 'Ferry', tipAr: 'لامس الشفة السفلى بالأسنان العليا مع اهتزاز واضح.' },
  { symbol: '/ŋ/', nameAr: 'صوت الغنة الأنفي ng', words: ['Morning', 'Ring', 'Song'], contrast: 'Mor-nin', tipAr: 'ارفع مؤخرة اللسان للخلف ودع الصوت يخرج من الأنف دون نطق G واضحة.' },
];

export const AI_AGENTS = [
  { id: 'debate', name: 'شريك جدال', roleAr: 'يرفض التنازل لتقوية حجتك وإقناعك', opener: 'I firmly believe AI will replace most traditional classrooms within ten years. Convince me otherwise.' },
  { id: 'native_us', name: 'أمريكي (US)', roleAr: 'لهجة أمريكية وتعابير يومية طبيعية', opener: 'Hey there! Long time no see. What is something cool you learned this week?' },
  { id: 'native_uk', name: 'بريطاني (UK)', roleAr: 'لهجة لندن الراقية وتعابير بريطانية', opener: 'Lovely to meet you! Fancy a quick chat over a virtual cup of tea?' },
  { id: 'native_au', name: 'أسترالي (AU)', roleAr: 'لهجة أسترالية ودودة ومصطلحات عفوية', opener: 'G’day mate! Hope you are having a ripper day. Ready for a quick yarn?' },
  { id: 'critic', name: 'ناقد أدبي', roleAr: 'يقيّم القصص والأسلوب والصور الفنية', opener: 'Share two or three sentences from your story, and I will give you honest literary feedback.' },
  { id: 'academic', name: 'معلم أكاديمي', roleAr: 'يطوّر الأبحاث والاستشهادات والبنية الرسمية', opener: 'Paste your thesis statement or academic paragraph to polish its clarity and structure.' },
  { id: 'negotiator', name: 'محاور عمل', roleAr: 'يتفاوض معك على راتب أو عقد أو صفقة', opener: 'We like your profile, but our budget is 20% below your request. What is your counteroffer?' },
  { id: 'doctor', name: 'طبيب افتراضي', roleAr: 'يناقش الحالات السريرية بدقة طبية', opener: 'A 45-year-old presents with fatigue and dizziness. What initial history questions will you ask?' },
  { id: 'patient', name: 'مريض افتراضي', roleAr: 'يصف أعراضه لتشخصه وتُظهر تعاطفك', opener: 'Doctor, I have had a sore throat and mild fever since Tuesday. Can you help me?' },
  { id: 'angry_customer', name: 'عميل غاضب', roleAr: 'شكوى ضاغطة بميزانية محدودة', opener: 'My order arrived broken before my event tomorrow! What are you going to do about it?' },
  { id: 'curious_kid', name: 'طفل فضولي', roleAr: 'يطرح "لماذا؟" لتبسّط أفكارك المعقدة', opener: 'Why is the sky blue during the day and dark at night?' },
  { id: 'journalist', name: 'صحفي محاور', roleAr: 'يطرح أسئلة صحفية صعبة تحت الضغط', opener: 'Welcome to the live broadcast. Critics say your new plan ignores small communities. Your response?' },
  { id: 'hiring_manager', name: 'مدير توظيف صارم', roleAr: 'مقابلة ضغط بتقييم 10 معايير', opener: 'Tell me about a major mistake you made at work and why I should still hire you.' },
  { id: 'podcast_host', name: 'مضيف بودكاست', roleAr: 'حوار صوتي/نصي عميق ومطول', opener: 'Welcome to our podcast! What single habit changed your life most in the past year?' },
];

export const WRITING_MODES = [
  { id: 'essay', label: 'مقال أكاديمي', placeholder: 'Write a short essay paragraph stating your opinion with supporting reasons...' },
  { id: 'creative', label: 'كتابة إبداعية', placeholder: 'Write the opening of a short story...' },
  { id: 'poem', label: 'شعر وإيقاع', placeholder: 'Write 4–6 lines of English poetry focusing on rhythm and rhyme...' },
  { id: 'diary', label: 'يوميات إنجليزية', placeholder: 'Write briefly about what happened today and how it felt...' },
  { id: 'blog', label: 'مقال مدونة + SEO', placeholder: 'Write a catchy blog title and intro paragraph...' },
  { id: 'speech', label: 'خطبة وإلقاء', placeholder: 'Write a short inspiring speech opening with pauses...' },
  { id: 'formal_letter', label: 'رسالة رسمية', placeholder: 'Write a formal letter to a university, employer, or embassy...' },
  { id: 'review', label: 'مراجعة نقدية', placeholder: 'Review a movie, restaurant, or book you recently tried...' },
  { id: 'complaint', label: 'رسالة شكوى', placeholder: 'Write a polite complaint email requesting a refund or replacement...' },
  { id: 'emotion_journal', label: 'يوميات المشاعر', placeholder: 'Describe your current feelings in English for supportive coaching...' },
];

export const ETYMOLOGY_TREES = [
  { word: 'Salary', root: 'Latin: sal (ملح)', steps: ['Sal (ملح)', 'Salarium (مخصص شراء الملح للجنود)', 'Salary (راتب شهري)'], ar: 'كان يُدفع للجنود الرومان مقابل الملح!' },
  { word: 'Algorithm', root: 'Arabic: الخوارزمي', steps: ['محمد بن موسى الخوارزمي', 'Latin: Algoritmi', 'Algorithm (خوارزمية)'], ar: 'مشتقة مباشرة من اسم العالم المسلم الخوارزمي.' },
  { word: 'Nice', root: 'Latin: nescius (جاهل)', steps: ['Nescius (غير عارف)', 'Old French: nice (بسيط)', 'Modern English: nice (لطيف)'], ar: 'تغير معناها تمامًا من سلبي إلى إيجابي عبر القرون!' },
  { word: 'Disaster', root: 'Greek/Italian: dis + astro', steps: ['Dis (سيئ)', 'Astro (نجم)', 'Disaster (كارثة)'], ar: 'حرفيًا تعني "نجم سيئ" وفق معتقدات الفلك القديمة.' },
];

export const HISTORY_TIMELINE = [
  { era: '450 م', title: 'الإنجليزية القديمة (Old English)', desc: 'وصول القبائل الأنجلوساكسونية وإدخال كلمات يومية مثل water, house, mother.' },
  { era: '800 م', title: 'تأثير الفايكنج الإسكندنافي', desc: 'دخلت كلمات شائعة مثل sky, window, they, egg.' },
  { era: '1066 م', title: 'الفتح النورماندي والفرنسية', desc: 'ثراء هائل في مصطلحات القانون والطعام مثل justice, royal, menu.' },
  { era: '1200–1450 م', title: 'العصر الذهبي للأثر العربي', desc: 'انتقلت algebra, coffee, cotton, sugar, chemistry عبر الأندلس والترجمة.' },
  { era: '1500 م', title: 'التحول الصوتي العظيم', desc: 'تغير نطق الحروف الصوتية فظهرت فجوة بين الكتابة والنطق الإنجليزي.' },
  { era: '1600 م', title: 'عصر شكسبير', desc: 'أضاف أكثر من 1700 كلمة وتعبير مستخدم اليوم مثل lonely وgenerous.' },
  { era: '1755 م', title: 'أول قاموس شامل لصموئيل جونسون', desc: 'توحيد الإملاء الإنجليزي بعد قرون من التفاوت.' },
  { era: '1850 م', title: 'التنوع الأمريكي والبريطاني', desc: 'قاموس نوح ويبستر يبسط color بدل colour وcenter بدل centre.' },
  { era: '1950 م', title: 'عولمة السينما والإعلام', desc: 'انتشار الإنجليزية كلغة أولى في الطيران والعلوم والترفيه.' },
  { era: '2000+ م', title: 'الإنجليزية الرقمية العالمية', desc: 'ظهور مصطلحات مثل stream, meme, binge-watch, cloud.' },
];

export const FIVE_DIALECTS_QUIZ = [
  { phrase: 'I’ll grab a double-double and put on my toque.', dialect: 'كندية (CA)', meaningAr: 'سآخذ قهوة بكريمتين وسكرين وأرتدي قبعة الشتاء.' },
  { phrase: 'Please do the needful and revert back.', dialect: 'هندية (IN)', meaningAr: 'يرجى اتخاذ اللازم والرد عليّ.' },
  { phrase: 'Let’s have a arvo barbie near the beach.', dialect: 'أسترالية (AU)', meaningAr: 'دعنا نقيم شواءً عصرًا قرب الشاطئ.' },
  { phrase: 'I’m knackered after queuing for the tube.', dialect: 'بريطانية (UK)', meaningAr: 'أنا منهك بعد الانتظار في طابور المترو.' },
  { phrase: 'Take the elevator down to the parking lot.', dialect: 'أمريكية (US)', meaningAr: 'استقلّ المصعد إلى موقف السيارات.' },
];

export const POP_CULTURE_REFS = [
  { ref: 'May the Force be with you', origin: 'Star Wars', meaningAr: 'تُستخدم للتمني بالتوفيق والدعم المعنوي.' },
  { ref: 'Binge-watch', origin: 'Netflix / Streaming', meaningAr: 'مشاهدة عدة حلقات متتالية من مسلسل دفعة واحدة.' },
  { ref: 'Plot twist', origin: 'Cinema & Stories', meaningAr: 'تطور غير متوقع يقلب مجرى القصة.' },
  { ref: 'Red flag', origin: 'Modern Social Slang', meaningAr: 'علامة تحذير تشير لمشكلة محتملة.' },
  { ref: 'Go the extra mile', origin: 'Idiomatic / Pop', meaningAr: 'بذل جهد إضافي فوق المطلوب.' },
];

export const LITERARY_EXCERPTS = [
  { author: 'William Shakespeare', text: 'All the world’s a stage, and all the men and women merely players.', ar: 'العالم كله مسرح، والرجال والنساء جميعًا مجرد ممثلين عليه.' },
  { author: 'George Orwell', text: 'If liberty means anything at all, it means the right to tell people what they do not want to hear.', ar: 'إن كانت للحرية أي معنى، فهي الحق في أن تقول للناس ما لا يرغبون في سماعه.' },
  { author: 'Ernest Hemingway', text: 'Courage is grace under pressure.', ar: 'الشجاعة هي الرقي والثبات تحت الضغط.' },
];

export const SLANG_TIMELINE = [
  { decade: '1940s', word: 'Jeepers / Swell', meaningAr: 'رائع / يا للدهشة' },
  { decade: '1960s', word: 'Groovy / Far out', meaningAr: 'مميز وعصري' },
  { decade: '1980s', word: 'Rad / Totally', meaningAr: 'رهيب جدًا' },
  { decade: '1990s', word: 'My bad / Whatever', meaningAr: 'خطئي / كما تشاء' },
  { decade: '2010s', word: 'Low-key / Flex', meaningAr: 'بشكل خفي / يستعرض' },
  { decade: '2020s', word: 'No cap / Vibe check', meaningAr: 'بلا مبالغة / فحص المزاج العام' },
];

export const PUZZLES_LIST = [
  { q: 'I have keys but no locks. I have space but no room. What am I?', options: ['Keyboard', 'Map', 'Clock'], answer: 'Keyboard', whyAr: 'لوحة المفاتيح تحتوي على أزرار ومفتاح مسافة (space)!' },
  { q: 'What gets wetter the more it dries?', options: ['Towel', 'Sun', 'Desert'], answer: 'Towel', whyAr: 'المنشفة تبتل كلما جففت شيئًا.' },
  { q: 'Which word is spelled incorrectly in every dictionary?', options: ['Incorrectly', 'Grammar', 'Language'], answer: 'Incorrectly', whyAr: 'تلاعب لفظي ذكي بكلمة incorrectly نفسها!' },
  { q: 'The more of me there is, the less you see. What am I?', options: ['Darkness', 'Light', 'Glass'], answer: 'Darkness', whyAr: 'كلما زاد الظلام قلت الرؤية.' },
];

export const FALLACIES_LIST = [
  { name: 'رجل القش (Straw Man)', exampleEn: 'You want fewer cars? So you want us all to walk to work!', fixAr: 'تحريف كلام الخصم ليسهل مهاجمته بدل مناقشة فكرته الحقيقية.' },
  { name: 'الشخصنة (Ad Hominem)', exampleEn: 'Do not trust his math; he dresses strangely.', fixAr: 'مهاجمة الشخص نفسه بدل مناقشة الدليل أو الحجة.' },
  { name: 'الاحتكام للأكثرية', exampleEn: 'Everyone believes it, so it must be true.', fixAr: 'شيوع الفكرة لا يثبت صحتها منطقيًا.' },
];

export const FEATURE_CATALOG_100: FeatureCatalogItem[] = [
  // 1. Neuroscience & Cognition (12)
  { id: 1, category: 'علم الأعصاب والإدراك', name: 'مقياس الحمل المعرفي', howItWorks: 'يتتبع زمن الاستجابة ودقة الإجابات ليحسب مؤشرًا من 0 إلى 100 ويخفض الصعوبة فوق 80.', explanation: 'يحمي الدماغ من الإرهاق الذهني ويحافظ على وتيرة تعلّم مريحة.', route: '/neuro' },
  { id: 2, category: 'علم الأعصاب والإدراك', name: 'تدريب الذاكرة العاملة (N-Back)', howItWorks: 'تسلسل حروف وأصوات تضغط فيه عندما يطابق العنصر ما قبله بـ N خطوات.', explanation: 'يقوّي الذاكرة العاملة والتركيز قبل بدء الدروس.', route: '/neuro' },
  { id: 3, category: 'علم الأعصاب والإدراك', name: 'كشف حالة التدفق', howItWorks: 'يرصد دقة أعلى من 85% وثبات السرعة ليخفي المشتتات ويعرض شارة التدفق.', explanation: 'يحمي التركيز العميق لتستمر في التعلّم بسلاسة.', route: '/neuro' },
  { id: 4, category: 'علم الأعصاب والإدراك', name: 'التثبيت أثناء النوم', howItWorks: 'تذكير مراجعة 3 دقائق قبل النوم مع نصائح جودة النوم.', explanation: 'يعزز نقل المفردات من الذاكرة قصيرة المدى إلى الطويلة أثناء النوم.', route: '/immersive' },
  { id: 5, category: 'علم الأعصاب والإدراك', name: 'التعلم ثنائي الترميز', howItWorks: 'يجمع الصورة والنص والصوت مع وصف بصري ذكي.', explanation: 'يربط الكلمة بقناة بصرية وصوتية لثبات مضاعف في الذاكرة.', route: '/immersive' },
  { id: 6, category: 'علم الأعصاب والإدراك', name: 'التدريب المتداخل', howItWorks: 'يمزج 60% من الموضوع الحالي مع 40% من مواضيع سابقة وضعفك.', explanation: 'يمنع الحفظ الآلي ويبني قدرة التمييز بين القواعد.', route: '/review' },
  { id: 7, category: 'علم الأعصاب والإدراك', name: 'الاسترجاع النشط المتقدم', howItWorks: 'يطلب تخيل الإجابة ذهنيًا قبل إظهار الحل ومقارنتها.', explanation: 'يقوّي مسارات الاستدعاء الذاتي في الذاكرة.', route: '/neuro' },
  { id: 8, category: 'علم الأعصاب والإدراك', name: 'تدريب التمييز', howItWorks: 'تمارين موجهة للمتشابهات مثل affect/effect وtheir/there.', explanation: 'يقضي على أكثر أخطاء الخلط الإملائي والدلالي شيوعًا.', route: '/neuro' },
  { id: 9, category: 'علم الأعصاب والإدراك', name: 'تدريب تبديل المهام', howItWorks: 'تبديل سريع بين العربية والإنجليزية كل 30 ثانية مع قياس الزمن.', explanation: 'يبني مرونة ذهنية للانتقال السلس بين اللغتين.', route: '/neuro' },
  { id: 10, category: 'علم الأعصاب والإدراك', name: 'قياس التلقائية', howItWorks: 'يحسب مؤشر (الدقة × السرعة) ÷ 100 ويتتبع المنحنى عبر الجولات.', explanation: 'يقيس الطلاقة التلقائية الحقيقية لا مجرد التذكر البطيء.', route: '/neuro' },
  { id: 11, category: 'علم الأعصاب والإدراك', name: 'التصور العقلي', howItWorks: 'زر "تخيلت" لتسجيل بناء الصورة الذهنية قبل قراءة الترجمة.', explanation: 'يعمق الربط الشعوري والبصري بالمفردات الجديدة.', route: '/neuro' },
  { id: 12, category: 'علم الأعصاب والإدراك', name: 'الوعي الصوتي', howItWorks: 'مسار مخصص للأصوات الصعبة /θ/ و/ð/ و/p/ و/v/ و/ŋ/.', explanation: 'يعالج جذور مشاكل النطق للناطقين بالعربية.', route: '/neuro' },
  // 2. Multi-Agent AI (12)
  { id: 13, category: 'وكلاء ذكاء اصطناعي', name: 'شريك جدال', howItWorks: 'شخصية تدافع عن رأيها بحزم وتقيّم قوة حجتك.', explanation: 'يدرّب الإقناع والتفكير النقدي بالإنجليزية.', route: '/agents' },
  { id: 14, category: 'وكلاء ذكاء اصطناعي', name: 'شريك ناطق أصلي', howItWorks: '3 شخصيات: أمريكي وبريطاني وأسترالي بلهجاتهم وعاميتهم.', explanation: 'يكسر حاجز الاستماع إلى لهجة واحدة فقط.', route: '/agents' },
  { id: 15, category: 'وكلاء ذكاء اصطناعي', name: 'ناقد أدبي', howItWorks: 'يقيّم الحبكة والصور الفنية والإيقاع الأسلوبي.', explanation: 'يرتقي بالكتابة الإبداعية لمستوى احترافي.', route: '/agents' },
  { id: 16, category: 'وكلاء ذكاء اصطناعي', name: 'معلم أكاديمي', howItWorks: 'يراجع الأطروحات والروابط والبنية الأكاديمية.', explanation: 'يهيئك للدراسة الجامعية والأبحاث الدولية.', route: '/agents' },
  { id: 17, category: 'وكلاء ذكاء اصطناعي', name: 'محاور عمل', howItWorks: 'مفاوضات راتب أو عقد بضغط واقعي وتقييم فعالية.', explanation: 'يصقل مهارات التفاوض المهني بالإنجليزية.', route: '/agents' },
  { id: 18, category: 'وكلاء ذكاء اصطناعي', name: 'طبيب افتراضي', howItWorks: 'مناقشة حالات سريرية وتبسيطها للمرضى.', explanation: 'يدرّب الدقة الطبية والطلاقة معًا.', route: '/agents' },
  { id: 19, category: 'وكلاء ذكاء اصطناعي', name: 'مريض افتراضي', howItWorks: 'يطرح أعراضًا وتُجري معه استجوابًا تشخيصيًا.', explanation: 'يحاكي العيادة الحقيقية والتعاطف المهني.', route: '/agents' },
  { id: 20, category: 'وكلاء ذكاء اصطناعي', name: 'عميل غاضب', howItWorks: 'شكوى حساسة بميزانية محدودة وتقييم الهدوء والحل.', explanation: 'يقوّي لغة خدمة العملاء وحل النزاعات.', route: '/agents' },
  { id: 21, category: 'وكلاء ذكاء اصطناعي', name: 'طفل فضولي', howItWorks: 'يسأل "لماذا؟" باستمرار لتشرح ببساطة.', explanation: 'يكشف مدى فهمك العميق عبر تبسيط الأفكار.', route: '/agents' },
  { id: 22, category: 'وكلاء ذكاء اصطناعي', name: 'صحفي محاور', howItWorks: 'أسئلة صحفية مباشرة تحت الضغط وبمتابعة سريعة.', explanation: 'يدرّب الخطابة وسرعة البديهة.', route: '/agents' },
  { id: 23, category: 'وكلاء ذكاء اصطناعي', name: 'مدير توظيف صارم', howItWorks: 'مقابلة عمل بضغط عالٍ واعتراضات واقعية.', explanation: 'يجعلك مستعدًا لأصعب مقابلات الشركات.', route: '/agents' },
  { id: 24, category: 'وكلاء ذكاء اصطناعي', name: 'مضيف بودكاست', howItWorks: 'حوار طويل بأسئلة عميقة ومفتوحة.', explanation: 'يدرّب الاسترسال والمحادثة المطولة.', route: '/agents' },
  // 3. AR/VR & Immersive (8)
  { id: 25, category: 'الواقع المعزز والغامر', name: 'بطاقات AR فوق الأجسام', howItWorks: 'التقط صورة عبر الكاميرا ليظهر الاسم بالإنجليزية والنطق عبر Vision.', explanation: 'يحوّل بيئتك المنزلية إلى قاموس حي.', route: '/immersive' },
  { id: 26, category: 'الواقع المعزز والغامر', name: 'فصل VR افتراضي', howItWorks: 'مشاهد مقهى ومطار وفندق ومكتب مع نقاط تفاعلية.', explanation: 'يدرّبك داخل السياق المكاني لكل موقف.', route: '/immersive' },
  { id: 27, category: 'الواقع المعزز والغامر', name: 'تجوّل بانورامي 360°', howItWorks: 'نقاط Hotspots تكشف الكلمات والجمل داخل المشهد.', explanation: 'تعلّم بصري غامر بدلاً من قوائم الحفظ.', route: '/immersive' },
  { id: 28, category: 'الواقع المعزز والغامر', name: 'صوت مكاني', howItWorks: 'يستخدم Web Audio PannerNode لتوجيه الصوت يمينًا ويسارًا وخلفك.', explanation: 'يدرّب الاستماع المكاني والاتجاهات بدقة.', route: '/immersive' },
  { id: 29, category: 'الواقع المعزز والغامر', name: 'مطاردة كنوز AR', howItWorks: 'تحديات تصوير أشياء يومية وفتح ألغاز لغوية عنها.', explanation: 'يحول اكتشاف المفردات إلى لعبة حقيقية.', route: '/immersive' },
  { id: 30, category: 'الواقع المعزز والغامر', name: 'محادثة VR مع شخصيات', howItWorks: 'محاكاة حوارية مع شخصيات في المشاهد الافتراضية.', explanation: 'يكسر رهبة المحادثة الواقعية.', route: '/immersive' },
  { id: 31, category: 'الواقع المعزز والغامر', name: 'غرفة اجتماعات VR', howItWorks: 'سيناريو اجتماع عمل متعدد الأدوار.', explanation: 'يجهزك لاجتماعات الشركات الدولية.', route: '/immersive' },
  { id: 32, category: 'الواقع المعزز والغامر', name: 'واجهة 3D للكلمات', howItWorks: 'فضاء ثلاثي الأبعاد دوّار لعرض المفردات والتفاعل معها.', explanation: 'تثبيت مكاني وبصري للكلمات الأساسية.', route: '/immersive' },
  // 4. Biometrics & Health (8)
  { id: 33, category: 'البيانات الحيوية والصحة', name: 'تتبع نبضات القلب (HRV)', howItWorks: 'قراءة اختيارية عبر Web Bluetooth أو إدخال محلي لتخفيف الصعوبة عند التوتر.', explanation: 'يواءم صعوبة الدراسة مع جاهزية جسمك.', route: '/immersive' },
  { id: 34, category: 'البيانات الحيوية والصحة', name: 'تتبع العين', howItWorks: 'جاهز للكاميرا لقياس التركيز القرائي مع تنبيه لطيف عند غياب الإذن.', explanation: 'يساعد في تحسين سرعة القراءة والتمركز.', route: '/immersive' },
  { id: 35, category: 'البيانات الحيوية والصحة', name: 'البصمات الصوتية', howItWorks: 'يرصد مؤشرات الإجهاد من جلسات الصوت ويقترح استراحة.', explanation: 'يحمي صوتك وتركيزك من الإرهاق.', route: '/immersive' },
  { id: 36, category: 'البيانات الحيوية والصحة', name: 'تكامل الساعات الذكية', howItWorks: 'مقارنة نشاطك اليومي (الخطوات) مع XP.', explanation: 'يربط اللياقة البدنية بتقدمك الذهني.', route: '/immersive' },
  { id: 37, category: 'البيانات الحيوية والصحة', name: 'التعلم أثناء الحركة', howItWorks: 'وضع صوتي متسلسل للمشي دون لمس الشاشة.', explanation: 'يحول وقت التنقل والرياضة إلى تعلّم ممتع.', route: '/immersive' },
  { id: 38, category: 'البيانات الحيوية والصحة', name: 'تذكير الترطيب', howItWorks: 'عداد ماء يومي مع زر "شربت".', explanation: 'يدعم التركيز وسرعة البديهة بالترطيب.', route: '/immersive' },
  { id: 39, category: 'البيانات الحيوية والصحة', name: 'تحسين النوم', howItWorks: 'تقييم جودة النوم وربطها بمراجعة ما قبل النوم.', explanation: 'يوظف النوم لتثبيت المفردات الجديدة.', route: '/immersive' },
  { id: 40, category: 'البيانات الحيوية والصحة', name: 'تمارين التنفس 4-7-8', howItWorks: 'دائرة متحركة تهدّئ التوتر قبل التحدث.', explanation: 'يخفف رهبة التحدث بالإنجليزية بسرعة.', route: '/immersive' },
  // 5. Advanced Content (10)
  { id: 41, category: 'أنواع محتوى متقدمة', name: 'دروس بأسلوب بودكاست', howItWorks: 'حوار مسموع مع ملخص ونقاط وأسئلة فهم.', explanation: 'يدرّب الأذن على الإنجليزية المسترسلة.', route: '/culture' },
  { id: 42, category: 'أنواع محتوى متقدمة', name: 'دروس بأسلوب أفلام وثائقية', howItWorks: 'سرد معرفي قصير مع تحليل مفردات ومفاهيم.', explanation: 'يمزج المتعة الثقافية بالتحليل اللغوي.', route: '/culture' },
  { id: 43, category: 'أنواع محتوى متقدمة', name: 'قصص تفاعلية متشعبة', howItWorks: 'اختياراتك تغير أحداث القصة ونهايتها.', explanation: 'يضاعف التفاعل والفهم السياقي.', route: '/culture' },
  { id: 44, category: 'أنواع محتوى متقدمة', name: 'مانغا / كوميكس بالإنجليزية', howItWorks: 'مشاهد متسلسلة بفقاعات حوار مع نطق وترجمة.', explanation: 'مثالية للمتعلمين البصريين.', route: '/culture' },
  { id: 45, category: 'أنواع محتوى متقدمة', name: 'تحليل مقالات إعلامية', howItWorks: 'تفكيك أسلوب الصحافة العالمية والمفردات الحية.', explanation: 'يدرّبك على قراءة الأخبار بثقة.', route: '/culture' },
  { id: 46, category: 'أنواع محتوى متقدمة', name: 'أوراق أكاديمية مبسطة', howItWorks: 'ملخصات بحثية واضحة مع مصطلحات أكاديمية.', explanation: 'يجسر الفجوة نحو القراءة الجامعية.', route: '/culture' },
  { id: 47, category: 'أنواع محتوى متقدمة', name: 'إنجليزية قانونية', howItWorks: 'مصطلحات العقود والالتزامات والبنود.', explanation: 'مفيدة للمحامين وأصحاب الأعمال.', route: '/culture' },
  { id: 48, category: 'أنواع محتوى متقدمة', name: 'دراسات حالة طبية', howItWorks: 'قصة سريرية كاملة من التشخيص حتى الشرح.', explanation: 'مصممة لطلاب الطب والتمريض.', route: '/culture' },
  { id: 49, category: 'أنواع محتوى متقدمة', name: 'إنجليزية مالية', howItWorks: 'مصطلحات القوائم والأسواق والاستثمار.', explanation: 'تطوّر لغة التحليل المالي والاقتصادي.', route: '/culture' },
  { id: 50, category: 'أنواع محتوى متقدمة', name: 'كتب مصورة للأطفال', howItWorks: 'جمل قصيرة ملونة مع صوت لطيف.', explanation: 'تُحبّب الصغار بالإنجليزية مبكرًا.', route: '/culture' },
  // 6. Written Production (10)
  { id: 51, category: 'الإنتاج اللغوي الكتابي', name: 'كتابة مقالات مصححة', howItWorks: 'تقييم البنية والحجج والقواعد مع نسخة محسنة.', explanation: 'يرفع درجتك في اختبارات الكتابة.', route: '/agents' },
  { id: 52, category: 'الإنتاج اللغوي الكتابي', name: 'كتابة إبداعية', howItWorks: 'تصحيح القصص واقتراح صور لغوية أجمل.', explanation: 'ينمّي خيالك وأسلوبك السردي.', route: '/agents' },
  { id: 53, category: 'الإنتاج اللغوي الكتابي', name: 'كتابة شعرية', howItWorks: 'تدريب القافية والإيقاع والصورة الشعرية.', explanation: 'يعزّز الإحساس الموسيقي بالإنجليزية.', route: '/agents' },
  { id: 54, category: 'الإنتاج اللغوي الكتابي', name: 'يوميات إنجليزية', howItWorks: 'حفظ وتصحيح تلقائي لسجل يومياتك.', explanation: 'يبني طلاقة التعبير اليومي.', route: '/agents' },
  { id: 55, category: 'الإنتاج اللغوي الكتابي', name: 'كتابة مدونات + SEO', howItWorks: 'تحسين العنوان والمقدمة والوضوح للقراء.', explanation: 'يجهزك للنشر والكتابة الرقمية.', route: '/agents' },
  { id: 56, category: 'الإنتاج اللغوي الكتابي', name: 'كتابة خطب', howItWorks: 'توجيهات الوقفات والتأثير والإلقاء.', explanation: 'يصقل مهارات التحدث أمام الجمهور.', route: '/agents' },
  { id: 57, category: 'الإنتاج اللغوي الكتابي', name: 'كتابة رسائل رسمية', howItWorks: 'تحليل النبرة المهنية والقوالب المناسبة.', explanation: 'أساسية للمراسلات الرسمية والجامعية.', route: '/agents' },
  { id: 58, category: 'الإنتاج اللغوي الكتابي', name: 'كتابة مراجعات', howItWorks: 'صياغة رأي نقدي متوازن لمنتج أو فيلم.', explanation: 'تطوّر مهارة الإقناع والتقييم.', route: '/agents' },
  { id: 59, category: 'الإنتاج اللغوي الكتابي', name: 'كتابة شكاوى مهذبة', howItWorks: 'رسالة شكوى احترافية مع تقييم الأسلوب.', explanation: 'تحل المشكلات بأسلوب دبلوماسي فعال.', route: '/agents' },
  { id: 60, category: 'الإنتاج اللغوي الكتابي', name: 'يوميات المشاعر', howItWorks: 'تعبّر عن مشاعرك بالإنجليزية وتنال دعمًا وتصحيحًا.', explanation: 'يربط اللغة بالذكاء العاطفي.', route: '/agents' },
  // 7. Executive Functions (8)
  { id: 61, category: 'الوظائف التنفيذية والتفكير', name: 'تدريب التركيز (بومودورو)', howItWorks: 'مؤقت جلسة 5–25 دقيقة بدون مشتتات.', explanation: 'يبني عادة التركيز العميق يوميًا.', route: '/neuro' },
  { id: 62, category: 'الوظائف التنفيذية والتفكير', name: 'بناء مدى الانتباه', howItWorks: 'تدرج مدة الجلسة مع تتبع الإنجاز.', explanation: 'يرفع قدرتك على المتابعة الطويلة.', route: '/neuro' },
  { id: 63, category: 'الوظائف التنفيذية والتفكير', name: 'N-Back متقدم (2–5)', howItWorks: 'اختر مستوى التحدي 2 إلى 5 لتوسيع سعة الذاكرة.', explanation: 'يدرّب التذكر اللحظي أثناء القراءة والاستماع.', route: '/neuro' },
  { id: 64, category: 'الوظائف التنفيذية والتفكير', name: 'سرعة المعالجة', howItWorks: 'اختبار رد فعل بالمللي ثانية وحفظ أفضل زمن.', explanation: 'يُسرّع استجابة الدماغ للمثيرات اللغوية.', route: '/neuro' },
  { id: 65, category: 'الوظائف التنفيذية والتفكير', name: 'التعرف على الأنماط', howItWorks: 'يعرض أمثلة وتستنتج القاعدة النحوية بنفسك.', explanation: 'التعلم الاستقرائي يدوم أطول من التلقين.', route: '/neuro' },
  { id: 66, category: 'الوظائف التنفيذية والتفكير', name: 'ألغاز وحل المشكلات', howItWorks: 'ألغاز لغوية ومنطقية بالإنجليزية مع الشرح.', explanation: 'يحفّز التفكير المباشر بالإنجليزية.', route: '/neuro' },
  { id: 67, category: 'الوظائف التنفيذية والتفكير', name: 'التفكير النقدي', howItWorks: 'تمييز المغالطات المنطقية بأمثلة واضحة.', explanation: 'يحسن دقة قراءة الأخبار والمناظرات.', route: '/neuro' },
  { id: 68, category: 'الوظائف التنفيذية والتفكير', name: 'القراءة التحليلية', howItWorks: 'استخراج الفكرة الرئيسية والتفاصيل الداعمة.', explanation: 'مفتاح التفوق في اختبارات القراءة الدولية.', route: '/culture' },
  // 8. Culture & Context (10)
  { id: 69, category: 'الثقافة والسياق', name: 'ملاحظات سياق ثقافي', howItWorks: 'توضيح العادات والآداب المرتبطة بالعبارات.', explanation: 'تجنب سوء الفهم الثقافي عند الحديث.', route: '/culture' },
  { id: 70, category: 'الثقافة والسياق', name: 'أصول المصطلحات (Etymology)', howItWorks: 'شجرة تطور الكلمة عبر اللاتينية والعربية والفرنسية.', explanation: 'تحوّل المفردات إلى قصص شيقة لا تُنسى.', route: '/culture' },
  { id: 71, category: 'الثقافة والسياق', name: 'تاريخ اللغة الإنجليزية', howItWorks: '10 محطات تفاعلية عبر خط زمني من 450م إلى اليوم.', explanation: 'يفسّر غرابة الإملاء وتنوع المفردات.', route: '/culture' },
  { id: 72, category: 'الثقافة والسياق', name: 'الفروق الإقليمية (5 لهجات)', howItWorks: 'مقارنة أمريكي/بريطاني/أسترالي/هندي/كندي.', explanation: 'يجهزك للتواصل العالمي المتنوع.', route: '/culture' },
  { id: 73, category: 'الثقافة والسياق', name: 'إشارات الثقافة الشعبية', howItWorks: 'أشهر تعابير الأفلام والمسلسلات بمعانيها.', explanation: 'يجعلك تفهم النكات والسياق الشعبي.', route: '/culture' },
  { id: 74, category: 'الثقافة والسياق', name: 'مقتطفات أدبية', howItWorks: 'روائع شكسبير وأورويل وهمنغواي مع الترجمة.', explanation: 'يرفع ذائقتك اللغوية والبلاغية.', route: '/culture' },
  { id: 75, category: 'الثقافة والسياق', name: 'تحليل الأفلام', howItWorks: 'تفكيك جمل السينما وسرعة الإلقاء.', explanation: 'يعزز فهم الحوار الواقعي غير الأكاديمي.', route: '/culture' },
  { id: 76, category: 'الثقافة والسياق', name: 'تحليل كلمات الأغاني', howItWorks: 'تدريب ملء الفراغات وفهم الاستعارات.', explanation: 'يقوّي الإيقاع الصوتي والمفردات التعبيرية.', route: '/culture' },
  { id: 77, category: 'الثقافة والسياق', name: 'تحليل الشعر الإنجليزي', howItWorks: 'إبراز الصور البيانية والوزن والقافية.', explanation: 'موجه للمستويات العليا ومحبي الأدب.', route: '/agents' },
  { id: 78, category: 'الثقافة والسياق', name: 'تطور العامية (Slang)', howItWorks: 'خط زمني من الأربعينيات إلى 2020s.', explanation: 'يبقيك مواكبًا للغة الشارع الحديثة.', route: '/culture' },
  // 9. B2B Local Simulation (10)
  { id: 79, category: 'المؤسسات والفرق (محلي)', name: 'لوحة تدريب فرق', howItWorks: 'إدارة ومتابعة تقدم أعضاء الفريق محليًا.', explanation: 'عرض جاهز لفرق الشركات دون خادم.', route: '/hub' },
  { id: 80, category: 'المؤسسات والفرق (محلي)', name: 'تحليلات HR', howItWorks: 'ملخصات دقة ومجالات ضعف الإدارات.', explanation: 'يقيس أثر التدريب المؤسسي.', route: '/hub' },
  { id: 81, category: 'المؤسسات والفرق (محلي)', name: 'SSO محاكي', howItWorks: 'واجهة محاكاة Azure AD / Okta بدون تسجيل فعلي.', explanation: 'يستعرض تجربة الدمج للمؤسسات.', route: '/hub' },
  { id: 82, category: 'المؤسسات والفرق (محلي)', name: 'رفع محتوى مخصص', howItWorks: 'استخراج نصي من ملفات CSV/TXT لتوليد تمارين.', explanation: 'تدريب مخصص على أدلة الشركة.', route: '/review' },
  { id: 83, category: 'المؤسسات والفرق (محلي)', name: 'تقارير للمدير (PDF)', howItWorks: 'تصدير فوري لملخص أداء الفريق بصيغة PDF.', explanation: 'يدعم القرارات المبنية على البيانات.', route: '/hub' },
  { id: 84, category: 'المؤسسات والفرق (محلي)', name: 'مسارات Onboarding', howItWorks: 'خطط تأهيل جاهزة للموظفين الجدد.', explanation: 'تسرّع اندماج الفريق بالإنجليزية المهنية.', route: '/hub' },
  { id: 85, category: 'المؤسسات والفرق (محلي)', name: 'معايير أداء (Benchmarks)', howItWorks: 'مقارنة محلية لمتوسط الفريق بالمعيار الصناعي.', explanation: 'توضّح موقعك التنافسي بسهولة.', route: '/hub' },
  { id: 86, category: 'المؤسسات والفرق (محلي)', name: 'شهادات للفرق (PDF + QR)', howItWorks: 'إصدار شهادات فريق موثقة برمز QR.', explanation: 'توثّق إنجازات الموظفين محليًا.', route: '/analytics' },
  { id: 87, category: 'المؤسسات والفرق (محلي)', name: 'تدريب الامتثال', howItWorks: 'مسارات GDPR والسلامة ومكافحة الفساد.', explanation: 'مصطلحات إلزامية في الشركات العالمية.', route: '/hub' },
  { id: 88, category: 'المؤسسات والفرق (محلي)', name: 'قطاعات صناعية', howItWorks: 'مسارات البنوك والمستشفيات والطيران والتجارة.', explanation: 'مفردات عملية مخصصة لكل قطاع.', route: '/hub' },
  // 10. Advanced Personalization (12)
  { id: 89, category: 'التخصيص المتقدم', name: 'كشف الكرونوتايب', howItWorks: 'تصنيفك إلى أسد أو دب أو ذئب أو دلفين.', explanation: 'يحدد إيقاع نشاطك البيولوجي الحقيقي.', route: '/hub' },
  { id: 90, category: 'التخصيص المتقدم', name: 'تحسين وقت التعلم', howItWorks: 'اقتراح أفضل ساعة للدرس حسب الكرونوتايب.', explanation: 'يدرس عقلك في قمة انتباهه اليومي.', route: '/hub' },
  { id: 91, category: 'التخصيص المتقدم', name: 'التعلم السياقي', howItWorks: 'تبديل اقتراح الدرس حسب مكانك (منزل/عمل/مقهى).', explanation: 'يربط التعلم بسياقك اللحظي.', route: '/hub' },
  { id: 92, category: 'التخصيص المتقدم', name: 'اقتراحات الطقس', howItWorks: 'اختيار درس مناسب لطقس اليوم (ممطر/مشمس...).', explanation: 'يجعل المحتوى قريبًا من يومك الواقعي.', route: '/hub' },
  { id: 93, category: 'التخصيص المتقدم', name: 'المزاج والمحتوى', howItWorks: '5 حالات مزاجية توجه نوع التمارين والقصص.', explanation: 'يوازن بين المتعة والتحدي النفسي.', route: '/hub' },
  { id: 94, category: 'التخصيص المتقدم', name: 'كشف مستوى الطاقة', howItWorks: 'اختيار طاقة عالية لتحديات أو منخفضة لمراجعة خفيفة.', explanation: 'يمنع التسرب في الأيام المزدحمة.', route: '/hub' },
  { id: 95, category: 'التخصيص المتقدم', name: 'توليد حسب الاهتمامات', howItWorks: 'يبني دروسًا مخصصة من مواضيعك المفضلة.', explanation: 'يديم الشغف والفضول اللغوي.', route: '/review' },
  { id: 96, category: 'التخصيص المتقدم', name: 'تحسين الـ Streak', howItWorks: 'تنبيهات ذكية وخطة سريعة لحماية سلسلتك.', explanation: 'يحافظ على زخم التعلم اليومي.', route: '/community' },
  { id: 97, category: 'التخصيص المتقدم', name: 'صعوبة تلقائية', howItWorks: 'تتكيف تلقائيًا مع الدقة والسرعة والحمل المعرفي.', explanation: 'توازن دائم بين السهل والمحفّز.', route: '/neuro' },
  { id: 98, category: 'التخصيص المتقدم', name: 'إعادة الالتزام بالهدف', howItWorks: 'رسالة دافئة وهدف مصغر عند الغياب 3 أيام.', explanation: 'تساعدك على العودة بدون شعور بالذنب.', route: '/hub' },
  { id: 99, category: 'التخصيص المتقدم', name: 'بناء الحلقة Habit Loop', howItWorks: 'تتبع الإشارة والروتين والمكافأة والتكرار.', explanation: 'يرسخ اللغة كعادة يومية تلقائية.', route: '/hub' },
  { id: 100, category: 'التخصيص المتقدم', name: 'تحسين المكافآت المتغيرة', howItWorks: 'صندوق غامض يومي ومكافآت مفاجئة عشوائية.', explanation: 'يبقي الدافعية متقدة على المدى الطويل.', route: '/' },
];
