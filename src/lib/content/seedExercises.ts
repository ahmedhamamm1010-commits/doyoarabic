import type { Exercise } from '@/src/types';

export const SEED_EXERCISES: Exercise[] = [
  // Unit 1: Greetings
  { id: 'u1-1', unitId: 'u1', type: 'translate_mcq', promptAr: 'كيف تقول "صباح الخير" بالإنجليزية؟', options: ['Good morning', 'Good night', 'Good evening', 'See you later'], correctAnswer: 'Good morning', transliteration: 'غود مورنينغ', grammarTip: 'نستخدم Good morning حتى الساعة 12 ظهرًا.', topic: 'التحيات', difficulty: 1 },
  { id: 'u1-2', unitId: 'u1', type: 'word_bank', promptAr: 'كوّن الجملة: "كيف حالك اليوم؟"', options: ['How', 'are', 'you', 'today?', 'is', 'am'], correctAnswer: 'How are you today?', transliteration: 'هاو آر يو توداي؟', grammarTip: 'الضمير you دائمًا يأخذ الفعل المساعد are.', topic: 'التحيات', difficulty: 1 },
  { id: 'u1-3', unitId: 'u1', type: 'listen_type', promptAr: 'استمع ثم اكتب ما تسمعه بالإنجليزية', englishSentence: 'Nice to meet you', correctAnswer: 'Nice to meet you', transliteration: 'نايس تو ميت يو', grammarTip: 'تُقال عند التعرف على شخص للمرة الأولى.', topic: 'التحيات', difficulty: 1 },
  { id: 'u1-4', unitId: 'u1', type: 'speak', promptAr: 'اقرأ هذه العبارة بصوت واضح:', englishSentence: 'Hello, my name is Omar', correctAnswer: 'Hello, my name is Omar', transliteration: 'هالو ماي نيم إز عمر', grammarTip: 'لاحظ نطق صوت /v/ و/z/ بلطف عند is.', topic: 'النطق والتعارف', difficulty: 1 },
  { id: 'u1-5', unitId: 'u1', type: 'match_pairs', promptAr: 'طابق الكلمات الإنجليزية بمعانيها العربية', pairs: [{ id: 'p1', en: 'Hello', ar: 'مرحبًا' }, { id: 'p2', en: 'Thank you', ar: 'شكرًا لك' }, { id: 'p3', en: 'Please', ar: 'من فضلك' }, { id: 'p4', en: 'Goodbye', ar: 'وداعًا' }], correctAnswer: 'matched', topic: 'التحيات', difficulty: 1 },
  { id: 'u1-6', unitId: 'u1', type: 'translate_free', promptAr: 'اكتب بالإنجليزية: "شكرًا جزيلاً"', correctAnswer: 'Thank you very much', transliteration: 'ثانك يو فيري ماتش', grammarTip: 'انتبه لنطق th هنا مثل حرف الثاء العربي.', topic: 'التحيات', difficulty: 1 },
  { id: 'u1-7', unitId: 'u1', type: 'shadowing', promptAr: 'استمع للجملة ثم كررها بنفس الإيقاع:', englishSentence: 'Excuse me, where is the exit?', correctAnswer: 'Excuse me, where is the exit?', transliteration: 'إكسكيوز مي وير إز ذا إكزت', grammarTip: 'نستخدم Excuse me للفت الانتباه بأدب.', topic: 'النطق والتعارف', difficulty: 1 },

  // Unit 2: Family & Pronouns
  { id: 'u2-1', unitId: 'u2', type: 'fill_blank', promptAr: 'أكمل الجملة: She ___ my sister.', englishSentence: 'She ___ my sister.', options: ['is', 'are', 'am', 'be'], correctAnswer: 'is', grammarTip: 'he / she / it تأخذ دائمًا is في المضارع.', arabicAnalogy: 'تشبه الجملة الاسمية في العربية لكن الإنجليزية تتطلب فعل كينونة صريح.', topic: 'الضمائر والأفعال المساعدة', difficulty: 1 },
  { id: 'u2-2', unitId: 'u2', type: 'translate_mcq', promptAr: 'ترجم: "أخي طبيب"', options: ['My brother is a doctor', 'My brother are doctor', 'My sister is a doctor', 'My father is a teacher'], correctAnswer: 'My brother is a doctor', grammarTip: 'نضع a أو an قبل الوظيفة المفردة.', topic: 'الأسرة', difficulty: 1 },
  { id: 'u2-3', unitId: 'u2', type: 'word_order', promptAr: 'رتّب الكلمات لتكوين جملة صحيحة: "والدي يعيش في القاهرة"', options: ['My', 'father', 'lives', 'in', 'Cairo'], correctAnswer: 'My father lives in Cairo', grammarTip: 'نضيف s للفعل مع المفرد الغائب في المضارع البسيط.', topic: 'الضمائر والأفعال المساعدة', difficulty: 1 },
  { id: 'u2-4', unitId: 'u2', type: 'match_pairs', promptAr: 'طابق أفراد العائلة', pairs: [{ id: 'f1', en: 'Mother', ar: 'الأم' }, { id: 'f2', en: 'Uncle', ar: 'العم / الخال' }, { id: 'f3', en: 'Cousin', ar: 'ابن العم / الخال' }, { id: 'f4', en: 'Grandmother', ar: 'الجدة' }], correctAnswer: 'matched', topic: 'الأسرة', difficulty: 1 },
  { id: 'u2-5', unitId: 'u2', type: 'listen_type', promptAr: 'استمع واكتب الجملة', englishSentence: 'We are a happy family', correctAnswer: 'We are a happy family', grammarTip: 'we تأخذ are وليس is.', topic: 'الأسرة', difficulty: 1 },

  // Unit 3: Food & Cafe
  { id: 'u3-1', unitId: 'u3', type: 'translate_mcq', promptAr: 'كيف تطلب قهوة مع الحليب بأدب؟', options: ['I would like coffee with milk, please', 'Give me coffee milk now', 'I am coffee milk', 'Coffee want milk'], correctAnswer: 'I would like coffee with milk, please', grammarTip: 'I would like أكثر تهذيبًا من I want.', topic: 'الطعام والمقاهي', difficulty: 1 },
  { id: 'u3-2', unitId: 'u3', type: 'word_bank', promptAr: 'كوّن الجملة: "أريد كوب ماء من فضلك"', options: ['I', 'want', 'a', 'glass', 'of', 'water', 'bread'], correctAnswer: 'I want a glass of water', transliteration: 'آي وونت أ غلاس أوف ووتر', grammarTip: 'glass of water تعني كوب ماء.', topic: 'الطعام والمقاهي', difficulty: 1 },
  { id: 'u3-3', unitId: 'u3', type: 'fill_blank', promptAr: 'أكمل: Can I have the ___, please?', englishSentence: 'Can I have the ___, please?', options: ['bill', 'wall', 'door', 'chair'], correctAnswer: 'bill', grammarTip: 'the bill في بريطانيا وthe check في أمريكا تعنيان الفاتورة.', dialectUs: 'the check', dialectUk: 'the bill', dialectAu: 'the bill', topic: 'الطعام والمقاهي', difficulty: 1 },
  { id: 'u3-4', unitId: 'u3', type: 'speak', promptAr: 'انطق طلب المطعم التالي:', englishSentence: 'I would like hot tea without sugar', correctAnswer: 'I would like hot tea without sugar', grammarTip: 'ركز على صوت /θ/ في without.', topic: 'النطق والتعارف', difficulty: 1 },
  { id: 'u3-5', unitId: 'u3', type: 'match_pairs', promptAr: 'طابق الأطعمة والمشروبات', pairs: [{ id: 'fd1', en: 'Bread', ar: 'خبز' }, { id: 'fd2', en: 'Cheese', ar: 'جبن' }, { id: 'fd3', en: 'Honey', ar: 'عسل' }, { id: 'fd4', en: 'Juice', ar: 'عصير' }], correctAnswer: 'matched', topic: 'الطعام والمقاهي', difficulty: 1 },

  // Unit 4: Numbers & Time
  { id: 'u4-1', unitId: 'u4', type: 'fill_blank', promptAr: 'أكمل: The meeting is ___ Monday.', englishSentence: 'The meeting is ___ Monday.', options: ['on', 'at', 'in', 'to'], correctAnswer: 'on', grammarTip: 'أيام الأسبوع تأخذ on، والساعات تأخذ at.', topic: 'أحرف الجر', difficulty: 1 },
  { id: 'u4-2', unitId: 'u4', type: 'fill_blank', promptAr: 'أكمل: I wake up ___ seven o’clock.', englishSentence: 'I wake up ___ seven o’clock.', options: ['at', 'on', 'in', 'by'], correctAnswer: 'at', grammarTip: 'نستخدم at مع الوقت المحدد مثل at 7:00.', topic: 'أحرف الجر', difficulty: 1 },
  { id: 'u4-3', unitId: 'u4', type: 'translate_free', promptAr: 'اكتب بالإنجليزية: "كم الساعة الآن؟"', correctAnswer: 'What time is it', transliteration: 'وات تايم إز إت؟', grammarTip: 'يمكن أيضًا قول: Do you have the time?', topic: 'الأرقام والوقت', difficulty: 1 },
  { id: 'u4-4', unitId: 'u4', type: 'word_order', promptAr: 'رتّب الكلمات: "نحن نسافر في الصيف"', options: ['We', 'travel', 'in', 'the', 'summer'], correctAnswer: 'We travel in the summer', grammarTip: 'الفصول والشهور والسنوات تأخذ in.', topic: 'أحرف الجر', difficulty: 1 },
  { id: 'u4-5', unitId: 'u4', type: 'listen_type', promptAr: 'استمع واكتب الموعد', englishSentence: 'See you tomorrow morning', correctAnswer: 'See you tomorrow morning', topic: 'الأرقام والوقت', difficulty: 1 },

  // Unit 5: Boss 1
  { id: 'u5-1', unitId: 'u5', type: 'translate_mcq', promptAr: 'تحدي الزعيم: اختر الترجمة الأدق لـ "هل تتحدث الإنجليزية؟"', options: ['Do you speak English?', 'Are you speak English?', 'You speaking English?', 'Does you speak English?'], correctAnswer: 'Do you speak English?', grammarTip: 'للسؤال في المضارع البسيط نستخدم Do/Does.', topic: 'الضمائر والأفعال المساعدة', difficulty: 1 },
  { id: 'u5-2', unitId: 'u5', type: 'word_bank', promptAr: 'كوّن: "هذه قهوتي المفضلة"', options: ['This', 'is', 'my', 'favorite', 'coffee', 'are', 'your'], correctAnswer: 'This is my favorite coffee', topic: 'الطعام والمقاهي', difficulty: 1 },
  { id: 'u5-3', unitId: 'u5', type: 'fill_blank', promptAr: 'My birthday is ___ May.', englishSentence: 'My birthday is ___ May.', options: ['in', 'on', 'at', 'of'], correctAnswer: 'in', topic: 'أحرف الجر', difficulty: 1 },
  { id: 'u5-4', unitId: 'u5', type: 'translate_free', promptAr: 'اكتب: "من أين أنت؟"', correctAnswer: 'Where are you from', topic: 'التحيات', difficulty: 1 },
  { id: 'u5-5', unitId: 'u5', type: 'speak', promptAr: 'انطق بثقة:', englishSentence: 'Thank you for your help today', correctAnswer: 'Thank you for your help today', topic: 'النطق والتعارف', difficulty: 1 },
  { id: 'u5-6', unitId: 'u5', type: 'match_pairs', promptAr: 'مراجعة شاملة سريعة', pairs: [{ id: 'b1', en: 'Evening', ar: 'مساء' }, { id: 'b2', en: 'Brother', ar: 'أخ' }, { id: 'b3', en: 'Water', ar: 'ماء' }, { id: 'b4', en: 'Today', ar: 'اليوم' }], correctAnswer: 'matched', topic: 'التحيات', difficulty: 1 },

  // Unit 6: Daily Routine
  { id: 'u6-1', unitId: 'u6', type: 'translate_mcq', promptAr: 'ترجم: "أستيقظ مبكرًا كل يوم"', options: ['I wake up early every day', 'I am wake up early', 'I waking up early', 'I wake up yesterday'], correctAnswer: 'I wake up early every day', topic: 'المضارع البسيط', difficulty: 1 },
  { id: 'u6-2', unitId: 'u6', type: 'fill_blank', promptAr: 'Ahmed ___ coffee every morning.', englishSentence: 'Ahmed ___ coffee every morning.', options: ['drinks', 'drink', 'drinking', 'drank'], correctAnswer: 'drinks', grammarTip: 'نضيف s لأن الفاعل مفرد غائب.', topic: 'المضارع البسيط', difficulty: 1 },
  { id: 'u6-3', unitId: 'u6', type: 'word_order', promptAr: 'رتّب: "أنا أقرأ كتابًا قبل النوم"', options: ['I', 'read', 'a', 'book', 'before', 'sleep'], correctAnswer: 'I read a book before sleep', topic: 'المضارع البسيط', difficulty: 1 },
  { id: 'u6-4', unitId: 'u6', type: 'listen_type', promptAr: 'استمع واكتب', englishSentence: 'She goes to work by bus', correctAnswer: 'She goes to work by bus', topic: 'المضارع البسيط', difficulty: 2 },
  { id: 'u6-5', unitId: 'u6', type: 'shadowing', promptAr: 'كرر الجملة بإيقاع طبيعي:', englishSentence: 'I brush my teeth after breakfast', correctAnswer: 'I brush my teeth after breakfast', topic: 'النطق والتعارف', difficulty: 1 },

  // Unit 7: Home & City
  { id: 'u7-1', unitId: 'u7', type: 'fill_blank', promptAr: 'The keys are ___ the table.', englishSentence: 'The keys are ___ the table.', options: ['on', 'in', 'at', 'under to'], correctAnswer: 'on', grammarTip: 'on تعني على سطح شيء.', topic: 'أحرف الجر', difficulty: 1 },
  { id: 'u7-2', unitId: 'u7', type: 'translate_mcq', promptAr: 'ما معنى "Pharmacy"؟', options: ['صيدلية', 'مكتبة', 'محطة قطار', 'مستشفى'], correctAnswer: 'صيدلية', dialectUs: 'pharmacy / drugstore', dialectUk: 'chemist / pharmacy', dialectAu: 'chemist', topic: 'المنزل والمدينة', difficulty: 1 },
  { id: 'u7-3', unitId: 'u7', type: 'word_bank', promptAr: 'كوّن: "المستشفى بجوار البنك"', options: ['The', 'hospital', 'is', 'next', 'to', 'the', 'bank'], correctAnswer: 'The hospital is next to the bank', topic: 'أحرف الجر', difficulty: 2 },
  { id: 'u7-4', unitId: 'u7', type: 'match_pairs', promptAr: 'طابق غرف المنزل', pairs: [{ id: 'h1', en: 'Kitchen', ar: 'المطبخ' }, { id: 'h2', en: 'Bedroom', ar: 'غرفة النوم' }, { id: 'h3', en: 'Garden', ar: 'الحديقة' }, { id: 'h4', en: 'Balcony', ar: 'الشرفة' }], correctAnswer: 'matched', topic: 'المنزل والمدينة', difficulty: 1 },
  { id: 'u7-5', unitId: 'u7', type: 'translate_free', promptAr: 'اكتب: "أين أقرب محطة؟"', correctAnswer: 'Where is the nearest station', topic: 'المنزل والمدينة', difficulty: 2 },

  // Unit 8: Shopping
  { id: 'u8-1', unitId: 'u8', type: 'translate_mcq', promptAr: 'كيف تسأل عن سعر القميص؟', options: ['How much is this shirt?', 'How many is this shirt?', 'What price are shirt?', 'Who is this shirt?'], correctAnswer: 'How much is this shirt?', grammarTip: 'نستخدم How much للأسعار والكميات غير المعدودة.', topic: 'التسوق', difficulty: 1 },
  { id: 'u8-2', unitId: 'u8', type: 'word_bank', promptAr: 'كوّن: "هل لديكم هذا بمقاس أكبر؟"', options: ['Do', 'you', 'have', 'this', 'in', 'a', 'larger', 'size?'], correctAnswer: 'Do you have this in a larger size?', topic: 'التسوق', difficulty: 2 },
  { id: 'u8-3', unitId: 'u8', type: 'fill_blank', promptAr: 'Can I pay by ___ card?', englishSentence: 'Can I pay by ___ card?', options: ['credit', 'paper', 'water', 'table'], correctAnswer: 'credit', topic: 'التسوق', difficulty: 1 },
  { id: 'u8-4', unitId: 'u8', type: 'match_pairs', promptAr: 'طابق مفردات التسوق', pairs: [{ id: 's1', en: 'Discount', ar: 'خصم' }, { id: 's2', en: 'Receipt', ar: 'إيصال' }, { id: 's3', en: 'Expensive', ar: 'غالي الثمن' }, { id: 's4', en: 'Cheap', ar: 'رخيص' }], correctAnswer: 'matched', topic: 'التسوق', difficulty: 1 },
  { id: 'u8-5', unitId: 'u8', type: 'listen_type', promptAr: 'استمع واكتب', englishSentence: 'This jacket fits me well', correctAnswer: 'This jacket fits me well', topic: 'التسوق', difficulty: 2 },

  // Unit 9: Weather
  { id: 'u9-1', unitId: 'u9', type: 'translate_mcq', promptAr: 'ترجم: "الجو مشمس ودافئ اليوم"', options: ['It is sunny and warm today', 'It is raining cold today', 'It is snowing hot today', 'The sky is cloudy dark'], correctAnswer: 'It is sunny and warm today', topic: 'الطقس', difficulty: 1 },
  { id: 'u9-2', unitId: 'u9', type: 'fill_blank', promptAr: 'Take your umbrella, it is ___.', englishSentence: 'Take your umbrella, it is ___.', options: ['raining', 'sunny', 'dry', 'hot'], correctAnswer: 'raining', topic: 'الطقس', difficulty: 1 },
  { id: 'u9-3', unitId: 'u9', type: 'match_pairs', promptAr: 'طابق الفصول الأربعة', pairs: [{ id: 'w1', en: 'Spring', ar: 'الربيع' }, { id: 'w2', en: 'Summer', ar: 'الصيف' }, { id: 'w3', en: 'Autumn', ar: 'الخريف' }, { id: 'w4', en: 'Winter', ar: 'الشتاء' }], correctAnswer: 'matched', topic: 'الطقس', difficulty: 1 },
  { id: 'u9-4', unitId: 'u9', type: 'word_order', promptAr: 'رتّب: "أنا أحب النسيم البارد في المساء"', options: ['I', 'love', 'the', 'cool', 'breeze', 'at', 'night'], correctAnswer: 'I love the cool breeze at night', topic: 'الطقس', difficulty: 2 },
  { id: 'u9-5', unitId: 'u9', type: 'speak', promptAr: 'اقرأ الجملة بصوتك:', englishSentence: 'The weather is wonderful this spring', correctAnswer: 'The weather is wonderful this spring', topic: 'الطقس', difficulty: 1 },

  // Unit 10: Past Simple (Legendary)
  { id: 'u10-1', unitId: 'u10', type: 'fill_blank', promptAr: 'Yesterday, I ___ to the library.', englishSentence: 'Yesterday, I ___ to the library.', options: ['went', 'go', 'goed', 'going'], correctAnswer: 'went', grammarTip: 'الفعل go غير منتظم، وماضيه went.', topic: 'الماضي البسيط', difficulty: 2 },
  { id: 'u10-2', unitId: 'u10', type: 'translate_mcq', promptAr: 'ترجم: "هل شاهدت الفيلم ليلة أمس؟"', options: ['Did you watch the movie last night?', 'Do you watched the movie last night?', 'Were you watch the movie?', 'Have you saw the movie?'], correctAnswer: 'Did you watch the movie last night?', grammarTip: 'بعد Did يعود الفعل دائمًا للمصدر بدون ed.', topic: 'الماضي البسيط', difficulty: 2 },
  { id: 'u10-3', unitId: 'u10', type: 'word_bank', promptAr: 'كوّن: "نحن زرنا أجدادنا يوم الجمعة"', options: ['We', 'visited', 'our', 'grandparents', 'on', 'Friday', 'visit'], correctAnswer: 'We visited our grandparents on Friday', topic: 'الماضي البسيط', difficulty: 2 },
  { id: 'u10-4', unitId: 'u10', type: 'translate_free', promptAr: 'اكتب بالإنجليزية: "لقد اشتريت هاتفًا جديدًا"', correctAnswer: 'I bought a new phone', grammarTip: 'الماضي من buy هو bought.', topic: 'الماضي البسيط', difficulty: 2 },
  { id: 'u10-5', unitId: 'u10', type: 'match_pairs', promptAr: 'طابق الفعل بماضيه الشاذ', pairs: [{ id: 'ps1', en: 'Eat', ar: 'Ate (أكل)' }, { id: 'ps2', en: 'See', ar: 'Saw (رأى)' }, { id: 'ps3', en: 'Write', ar: 'Wrote (كتب)' }, { id: 'ps4', en: 'Speak', ar: 'Spoke (تحدث)' }], correctAnswer: 'matched', topic: 'الماضي البسيط', difficulty: 2 },
  { id: 'u10-6', unitId: 'u10', type: 'shadowing', promptAr: 'تدرّب على نطق الماضي:', englishSentence: 'I learned something new yesterday', correctAnswer: 'I learned something new yesterday', topic: 'الماضي البسيط', difficulty: 2 },

  // Unit 11: Airport
  { id: 'u11-1', unitId: 'u11', type: 'translate_mcq', promptAr: 'ما معنى "Boarding pass"؟', options: ['بطاقة صعود الطائرة', 'تأشيرة دخول', 'حقيبة سفر', 'بوابة الخروج'], correctAnswer: 'بطاقة صعود الطائرة', topic: 'السفر', difficulty: 2 },
  { id: 'u11-2', unitId: 'u11', type: 'word_bank', promptAr: 'كوّن: "أين بوابة المغادرة؟"', options: ['Where', 'is', 'the', 'departure', 'gate?', 'arrival', 'are'], correctAnswer: 'Where is the departure gate?', topic: 'السفر', difficulty: 2 },
  { id: 'u11-3', unitId: 'u11', type: 'fill_blank', promptAr: 'Please show me your ___ and ticket.', englishSentence: 'Please show me your ___ and ticket.', options: ['passport', 'pillow', 'menu', 'receipt'], correctAnswer: 'passport', topic: 'السفر', difficulty: 1 },
  { id: 'u11-4', unitId: 'u11', type: 'listen_type', promptAr: 'استمع لإعلان المطار واكتب', englishSentence: 'The flight has been delayed', correctAnswer: 'The flight has been delayed', topic: 'السفر', difficulty: 2 },
  { id: 'u11-5', unitId: 'u11', type: 'speak', promptAr: 'قل لموظف المطار:', englishSentence: 'I would like a window seat please', correctAnswer: 'I would like a window seat please', topic: 'السفر', difficulty: 2 },

  // Unit 12: Hotel & Directions
  { id: 'u12-1', unitId: 'u12', type: 'translate_mcq', promptAr: 'كيف تقول "لدي حجز باسم أحمد"؟', options: ['I have a reservation under Ahmed', 'I am reserve Ahmed', 'I booked for Ahmed sleep', 'My name room Ahmed'], correctAnswer: 'I have a reservation under Ahmed', topic: 'السفر', difficulty: 2 },
  { id: 'u12-2', unitId: 'u12', type: 'word_order', promptAr: 'رتّب: "سر مستقيمًا ثم انعطف يمينًا"', options: ['Go', 'straight', 'and', 'turn', 'right'], correctAnswer: 'Go straight and turn right', topic: 'السفر', difficulty: 2 },
  { id: 'u12-3', unitId: 'u12', type: 'fill_blank', promptAr: 'What time is ___ at the hotel?', englishSentence: 'What time is ___ at the hotel?', options: ['check-out', 'take-off', 'homework', 'traffic'], correctAnswer: 'check-out', topic: 'السفر', difficulty: 2 },
  { id: 'u12-4', unitId: 'u12', type: 'match_pairs', promptAr: 'طابق عبارات الفندق', pairs: [{ id: 'ht1', en: 'Reception', ar: 'الاستقبال' }, { id: 'ht2', en: 'Key card', ar: 'بطاقة الغرفة' }, { id: 'ht3', en: 'Breakfast included', ar: 'شامل الإفطار' }, { id: 'ht4', en: 'Luggage', ar: 'الأمتعة' }], correctAnswer: 'matched', topic: 'السفر', difficulty: 2 },
  { id: 'u12-5', unitId: 'u12', type: 'translate_free', promptAr: 'اكتب: "هل الإفطار مشمول؟"', correctAnswer: 'Is breakfast included', topic: 'السفر', difficulty: 2 },

  // Unit 13: Job Interviews
  { id: 'u13-1', unitId: 'u13', type: 'translate_mcq', promptAr: 'اختر أفضل إجابة عن نقاط القوة:', options: ['I work well under pressure', 'I hate working late', 'I sleep in meetings', 'I forget deadlines'], correctAnswer: 'I work well under pressure', topic: 'الأعمال', difficulty: 2 },
  { id: 'u13-2', unitId: 'u13', type: 'word_bank', promptAr: 'كوّن: "لدي خبرة ثلاث سنوات"', options: ['I', 'have', 'three', 'years', 'of', 'experience', 'has'], correctAnswer: 'I have three years of experience', topic: 'الأعمال', difficulty: 2 },
  { id: 'u13-3', unitId: 'u13', type: 'fill_blank', promptAr: 'Thank you for ___ me for this role.', englishSentence: 'Thank you for ___ me for this role.', options: ['considering', 'consider', 'considered', 'considers'], correctAnswer: 'considering', grammarTip: 'بعد حرف الجر for نستخدم الفعل + ing.', topic: 'الأعمال', difficulty: 2 },
  { id: 'u13-4', unitId: 'u13', type: 'shadowing', promptAr: 'تدرّب على نطق مقابلة العمل:', englishSentence: 'I am excited to join your team', correctAnswer: 'I am excited to join your team', topic: 'الأعمال', difficulty: 2 },
  { id: 'u13-5', unitId: 'u13', type: 'translate_free', promptAr: 'اكتب: "أتطلع إلى ردكم"', correctAnswer: 'I look forward to hearing from you', topic: 'الأعمال', difficulty: 3 },

  // Unit 14: Emails & Meetings
  { id: 'u14-1', unitId: 'u14', type: 'translate_mcq', promptAr: 'كيف تؤجل اجتماعًا بأسلوب احترافي؟', options: ['Could we reschedule our meeting?', 'Cancel meeting now!', 'No meeting today bye', 'I skip your meeting'], correctAnswer: 'Could we reschedule our meeting?', topic: 'الأعمال', difficulty: 2 },
  { id: 'u14-2', unitId: 'u14', type: 'fill_blank', promptAr: 'Please find the report ___ to this email.', englishSentence: 'Please find the report ___ to this email.', options: ['attached', 'broken', 'closed', 'sleepy'], correctAnswer: 'attached', topic: 'الأعمال', difficulty: 2 },
  { id: 'u14-3', unitId: 'u14', type: 'word_order', promptAr: 'رتّب: "دعنا نبدأ الاجتماع الآن"', options: ['Let', 'us', 'start', 'the', 'meeting', 'now'], correctAnswer: 'Let us start the meeting now', topic: 'الأعمال', difficulty: 2 },
  { id: 'u14-4', unitId: 'u14', type: 'match_pairs', promptAr: 'طابق مصطلحات العمل', pairs: [{ id: 'em1', en: 'Deadline', ar: 'الموعد النهائي' }, { id: 'em2', en: 'Agenda', ar: 'جدول الأعمال' }, { id: 'em3', en: 'Feedback', ar: 'ملاحظات / تقييم' }, { id: 'em4', en: 'Invoice', ar: 'فاتورة رسمية' }], correctAnswer: 'matched', topic: 'الأعمال', difficulty: 2 },
  { id: 'u14-5', unitId: 'u14', type: 'listen_type', promptAr: 'استمع لجملة الاجتماع واكتبها', englishSentence: 'Please share your screen now', correctAnswer: 'Please share your screen now', topic: 'الأعمال', difficulty: 2 },

  // Unit 15: Boss Business & Travel
  { id: 'u15-1', unitId: 'u15', type: 'translate_mcq', promptAr: 'ما معنى "follow up"?', options: ['المتابعة بعد تواصل سابق', 'الإلغاء النهائي', 'الاستقالة', 'السفر السريع'], correctAnswer: 'المتابعة بعد تواصل سابق', topic: 'الأعمال', difficulty: 2 },
  { id: 'u15-2', unitId: 'u15', type: 'word_bank', promptAr: 'كوّن: "هل يمكنك تأكيد الموعد؟"', options: ['Could', 'you', 'confirm', 'the', 'appointment?', 'forget', 'is'], correctAnswer: 'Could you confirm the appointment?', topic: 'الأعمال', difficulty: 2 },
  { id: 'u15-3', unitId: 'u15', type: 'fill_blank', promptAr: 'We agreed ___ the final budget.', englishSentence: 'We agreed ___ the final budget.', options: ['on', 'to at', 'with of', 'in for'], correctAnswer: 'on', topic: 'أحرف الجر', difficulty: 2 },
  { id: 'u15-4', unitId: 'u15', type: 'translate_free', promptAr: 'اكتب: "الوقت ينفد"', correctAnswer: 'We are running out of time', topic: 'الأفعال المركبة', difficulty: 3 },
  { id: 'u15-5', unitId: 'u15', type: 'speak', promptAr: 'انطق جملة التفاوض:', englishSentence: 'Let us find a solution for everyone', correctAnswer: 'Let us find a solution for everyone', topic: 'الأعمال', difficulty: 2 },
  { id: 'u15-6', unitId: 'u15', type: 'match_pairs', promptAr: 'مطابقة الأعمال والسفر', pairs: [{ id: 'bt1', en: 'Itinerary', ar: 'خطة الرحلة' }, { id: 'bt2', en: 'Contract', ar: 'عقد' }, { id: 'bt3', en: 'Delay', ar: 'تأخير' }, { id: 'bt4', en: 'Profit', ar: 'ربح' }], correctAnswer: 'matched', topic: 'الأعمال', difficulty: 2 },

  // Unit 16: Phrasal Verbs 1
  { id: 'u16-1', unitId: 'u16', type: 'translate_mcq', promptAr: 'ما معنى "give up"?', options: ['يستسلم', 'يستيقظ', 'يكتشف', 'يبدأ'], correctAnswer: 'يستسلم', topic: 'الأفعال المركبة', difficulty: 2 },
  { id: 'u16-2', unitId: 'u16', type: 'fill_blank', promptAr: 'I am looking ___ my keys.', englishSentence: 'I am looking ___ my keys.', options: ['for', 'up', 'off', 'away'], correctAnswer: 'for', grammarTip: 'look for تعني يبحث عن.', topic: 'الأفعال المركبة', difficulty: 2 },
  { id: 'u16-3', unitId: 'u16', type: 'match_pairs', promptAr: 'طابق الأفعال المركبة', pairs: [{ id: 'pv1', en: 'Wake up', ar: 'يستيقظ' }, { id: 'pv2', en: 'Turn on', ar: 'يُشغّل' }, { id: 'pv3', en: 'Put off', ar: 'يؤجّل' }, { id: 'pv4', en: 'Find out', ar: 'يكتشف' }], correctAnswer: 'matched', topic: 'الأفعال المركبة', difficulty: 2 },
  { id: 'u16-4', unitId: 'u16', type: 'word_bank', promptAr: 'كوّن: "لا تستسلم أبدًا"', options: ['Never', 'give', 'up', 'on', 'your', 'dreams', 'off'], correctAnswer: 'Never give up on your dreams', topic: 'الأفعال المركبة', difficulty: 2 },
  { id: 'u16-5', unitId: 'u16', type: 'shadowing', promptAr: 'كرر الجملة:', englishSentence: 'Please turn off the lights before leaving', correctAnswer: 'Please turn off the lights before leaving', topic: 'الأفعال المركبة', difficulty: 2 },

  // Unit 17: Phrasal Verbs 2
  { id: 'u17-1', unitId: 'u17', type: 'translate_mcq', promptAr: 'ما معنى "figure out"?', options: ['يفهم / يحل لغزًا', 'يغادر', 'يتجاهل', 'يكرر'], correctAnswer: 'يفهم / يحل لغزًا', topic: 'الأفعال المركبة', difficulty: 2 },
  { id: 'u17-2', unitId: 'u17', type: 'fill_blank', promptAr: 'We need to carry ___ this test.', englishSentence: 'We need to carry ___ this test.', options: ['out', 'in', 'by', 'up'], correctAnswer: 'out', grammarTip: 'carry out تعني ينفّذ أو يُجري.', topic: 'الأفعال المركبة', difficulty: 3 },
  { id: 'u17-3', unitId: 'u17', type: 'match_pairs', promptAr: 'طابق الأفعال المهنية', pairs: [{ id: 'pv5', en: 'Bring up', ar: 'يطرح موضوعًا' }, { id: 'pv6', en: 'Take over', ar: 'يتولى المسؤولية' }, { id: 'pv7', en: 'Cut down', ar: 'يقلل من' }, { id: 'pv8', en: 'Run out of', ar: 'ينفد منه' }], correctAnswer: 'matched', topic: 'الأفعال المركبة', difficulty: 3 },
  { id: 'u17-4', unitId: 'u17', type: 'word_order', promptAr: 'رتّب: "استطعنا حل المشكلة معًا"', options: ['We', 'figured', 'out', 'the', 'problem', 'together'], correctAnswer: 'We figured out the problem together', topic: 'الأفعال المركبة', difficulty: 2 },
  { id: 'u17-5', unitId: 'u17', type: 'translate_free', promptAr: 'اكتب: "الاجتماع أُلغي"', correctAnswer: 'The meeting was called off', topic: 'الأفعال المركبة', difficulty: 3 },

  // Unit 18: Idioms
  { id: 'u18-1', unitId: 'u18', type: 'translate_mcq', promptAr: 'ما المقصود بـ "A piece of cake"?', options: ['أمر سهل جدًا', 'طعام لذيذ فقط', 'مشكلة كبيرة', 'مفاجأة سيئة'], correctAnswer: 'أمر سهل جدًا', topic: 'المصطلحات', difficulty: 2 },
  { id: 'u18-2', unitId: 'u18', type: 'translate_mcq', promptAr: 'متى نقول "Under the weather"?', options: ['عند الشعور بالإعياء الخفيف', 'عند السفر بالطائرة', 'عند النجاح في الاختبار', 'عند شراء ملابس جديدة'], correctAnswer: 'عند الشعور بالإعياء الخفيف', topic: 'المصطلحات', difficulty: 2 },
  { id: 'u18-3', unitId: 'u18', type: 'match_pairs', promptAr: 'طابق التعابير الاصطلاحية', pairs: [{ id: 'id1', en: 'Break a leg', ar: 'بالتوفيق!' }, { id: 'id2', en: 'Hit the road', ar: 'ننطلق في الطريق' }, { id: 'id3', en: 'Once in a blue moon', ar: 'نادرًا جدًا' }, { id: 'id4', en: 'Call it a day', ar: 'نكتفي بهذا اليوم' }], correctAnswer: 'matched', topic: 'المصطلحات', difficulty: 2 },
  { id: 'u18-4', unitId: 'u18', type: 'fill_blank', promptAr: 'The exam was a piece of ___.', englishSentence: 'The exam was a piece of ___.', options: ['cake', 'bread', 'rice', 'milk'], correctAnswer: 'cake', topic: 'المصطلحات', difficulty: 2 },
  { id: 'u18-5', unitId: 'u18', type: 'speak', promptAr: 'اقرأ التعبير التالي:', englishSentence: 'Practice makes perfect', correctAnswer: 'Practice makes perfect', topic: 'المصطلحات', difficulty: 2 },

  // Unit 19: Opinions & Connectors
  { id: 'u19-1', unitId: 'u19', type: 'fill_blank', promptAr: 'It was raining; ___, we enjoyed the trip.', englishSentence: 'It was raining; ___, we enjoyed the trip.', options: ['however', 'because', 'during', 'unless'], correctAnswer: 'however', topic: 'أدوات الربط', difficulty: 2 },
  { id: 'u19-2', unitId: 'u19', type: 'word_bank', promptAr: 'كوّن: "في رأيي، هذا الحل أفضل"', options: ['In', 'my', 'opinion,', 'this', 'solution', 'is', 'better'], correctAnswer: 'In my opinion, this solution is better', topic: 'أدوات الربط', difficulty: 2 },
  { id: 'u19-3', unitId: 'u19', type: 'match_pairs', promptAr: 'طابق أدوات الربط', pairs: [{ id: 'cn1', en: 'Therefore', ar: 'لذلك' }, { id: 'cn2', en: 'Although', ar: 'بالرغم من' }, { id: 'cn3', en: 'Moreover', ar: 'علاوة على ذلك' }, { id: 'cn4', en: 'Meanwhile', ar: 'في هذه الأثناء' }], correctAnswer: 'matched', topic: 'أدوات الربط', difficulty: 3 },
  { id: 'u19-4', unitId: 'u19', type: 'translate_mcq', promptAr: 'كيف توافق شخصًا دون خطأ شائع؟', options: ['I agree with you', 'I am agree with you', 'I agreeing you', 'Me is agree'], correctAnswer: 'I agree with you', grammarTip: 'لا نستخدم am مع agree!', topic: 'الأخطاء الشائعة', difficulty: 2 },
  { id: 'u19-5', unitId: 'u19', type: 'listen_type', promptAr: 'استمع واكتب', englishSentence: 'On the other hand it saves time', correctAnswer: 'On the other hand it saves time', topic: 'أدوات الربط', difficulty: 3 },

  // Unit 20: B2 Legendary
  { id: 'u20-1', unitId: 'u20', type: 'translate_mcq', promptAr: 'معنى "Think outside the box":', options: ['التفكير بإبداع خارج المألوف', 'العمل في مخزن', 'إغلاق المشروع', 'تكرار نفس الفكرة'], correctAnswer: 'التفكير بإبداع خارج المألوف', topic: 'المصطلحات', difficulty: 3 },
  { id: 'u20-2', unitId: 'u20', type: 'word_order', promptAr: 'رتّب: "الفعل أبلغ من القول"', options: ['Actions', 'speak', 'louder', 'than', 'words'], correctAnswer: 'Actions speak louder than words', topic: 'المصطلحات', difficulty: 3 },
  { id: 'u20-3', unitId: 'u20', type: 'fill_blank', promptAr: 'I am looking forward to ___ you.', englishSentence: 'I am looking forward to ___ you.', options: ['meeting', 'meet', 'met', 'meets'], correctAnswer: 'meeting', grammarTip: 'في هذا التعبير تأتي to كحرف جر، لذا يتبعها فعل + ing.', topic: 'الأخطاء الشائعة', difficulty: 3 },
  { id: 'u20-4', unitId: 'u20', type: 'translate_free', promptAr: 'اكتب: "الوقت كالسيف (الوقت من ذهب)"', correctAnswer: 'Time is money', topic: 'المصطلحات', difficulty: 2 },
  { id: 'u20-5', unitId: 'u20', type: 'speak', promptAr: 'انطق بجودة عالية:', englishSentence: 'Knowledge is power when shared wisely', correctAnswer: 'Knowledge is power when shared wisely', topic: 'المصطلحات', difficulty: 3 },

  // Unit 21 & 22: Medical
  { id: 'u21-1', unitId: 'u21', type: 'translate_mcq', promptAr: 'ما معنى "Symptom"؟', options: ['عَرَض مرضي', 'وصفة طبية', 'جراحة', 'ضغط الدم'], correctAnswer: 'عَرَض مرضي', topic: 'الطب', difficulty: 2 },
  { id: 'u21-2', unitId: 'u21', type: 'match_pairs', promptAr: 'طابق المصطلحات الطبية', pairs: [{ id: 'm1', en: 'Fever', ar: 'حمى' }, { id: 'm2', en: 'Headache', ar: 'صداع' }, { id: 'm3', en: 'Blood pressure', ar: 'ضغط الدم' }, { id: 'm4', en: 'Allergy', ar: 'حساسية' }], correctAnswer: 'matched', topic: 'الطب', difficulty: 2 },
  { id: 'u21-3', unitId: 'u21', type: 'word_bank', promptAr: 'كوّن: "منذ متى تعاني من هذا الألم؟"', options: ['How', 'long', 'have', 'you', 'had', 'this', 'pain?'], correctAnswer: 'How long have you had this pain?', topic: 'الطب', difficulty: 2 },
  { id: 'u21-4', unitId: 'u21', type: 'listen_type', promptAr: 'استمع وسجّل ملاحظة الطبيب', englishSentence: 'Take a deep breath please', correctAnswer: 'Take a deep breath please', topic: 'الطب', difficulty: 2 },
  { id: 'u21-5', unitId: 'u21', type: 'fill_blank', promptAr: 'The doctor wrote a ___ for antibiotics.', englishSentence: 'The doctor wrote a ___ for antibiotics.', options: ['prescription', 'presentation', 'promotion', 'permission'], correctAnswer: 'prescription', topic: 'الطب', difficulty: 2 },

  { id: 'u22-1', unitId: 'u22', type: 'translate_mcq', promptAr: 'ما معنى "Side effects"؟', options: ['آثار جانبية', 'فحوصات مخبرية', 'موعد متابعة', 'غرفة العمليات'], correctAnswer: 'آثار جانبية', topic: 'الطب', difficulty: 2 },
  { id: 'u22-2', unitId: 'u22', type: 'fill_blank', promptAr: 'Take two tablets ___ a day after meals.', englishSentence: 'Take two tablets ___ a day after meals.', options: ['twice', 'double', 'second', 'two times of'], correctAnswer: 'twice', topic: 'الطب', difficulty: 2 },
  { id: 'u22-3', unitId: 'u22', type: 'shadowing', promptAr: 'انطق إرشاد المريض:', englishSentence: 'Are you allergic to any medication?', correctAnswer: 'Are you allergic to any medication?', topic: 'الطب', difficulty: 2 },
  { id: 'u22-4', unitId: 'u22', type: 'match_pairs', promptAr: 'طابق مصطلحات الطوارئ', pairs: [{ id: 'm5', en: 'Emergency', ar: 'طوارئ' }, { id: 'm6', en: 'Injection', ar: 'حقنة' }, { id: 'm7', en: 'Recovery', ar: 'تعافٍ' }, { id: 'm8', en: 'Dosage', ar: 'جرعة' }], correctAnswer: 'matched', topic: 'الطب', difficulty: 2 },
  { id: 'u22-5', unitId: 'u22', type: 'translate_free', promptAr: 'اكتب: "اتصل بالإسعاف فورًا"', correctAnswer: 'Call an ambulance immediately', topic: 'الطب', difficulty: 3 },

  // Unit 23 & 24: Engineering
  { id: 'u23-1', unitId: 'u23', type: 'match_pairs', promptAr: 'طابق المصطلحات الهندسية', pairs: [{ id: 'e1', en: 'Blueprint', ar: 'مخطط هندسي' }, { id: 'e2', en: 'Safety helmet', ar: 'خوذة سلامة' }, { id: 'e3', en: 'Voltage', ar: 'الجهد الكهربائي' }, { id: 'e4', en: 'Maintenance', ar: 'صيانة' }], correctAnswer: 'matched', topic: 'الهندسة', difficulty: 2 },
  { id: 'u23-2', unitId: 'u23', type: 'fill_blank', promptAr: 'Always wear safety ___ on site.', englishSentence: 'Always wear safety ___ on site.', options: ['gear', 'soup', 'music', 'paper'], correctAnswer: 'gear', topic: 'الهندسة', difficulty: 2 },
  { id: 'u23-3', unitId: 'u23', type: 'word_bank', promptAr: 'كوّن: "التصميم يفي بكل المواصفات"', options: ['The', 'design', 'meets', 'all', 'specifications', 'break'], correctAnswer: 'The design meets all specifications', topic: 'الهندسة', difficulty: 3 },
  { id: 'u23-4', unitId: 'u23', type: 'translate_mcq', promptAr: 'معنى "Structural load":', options: ['الحمل الإنشائي', 'لون الجدار', 'مساحة الغرفة', 'درجة الحرارة'], correctAnswer: 'الحمل الإنشائي', topic: 'الهندسة', difficulty: 3 },
  { id: 'u23-5', unitId: 'u23', type: 'speak', promptAr: 'اقرأ التقرير الهندسي:', englishSentence: 'The inspection is scheduled for tomorrow', correctAnswer: 'The inspection is scheduled for tomorrow', topic: 'الهندسة', difficulty: 2 },

  { id: 'u24-1', unitId: 'u24', type: 'translate_mcq', promptAr: 'ما معنى "Troubleshooting"؟', options: ['استكشاف الأعطال وإصلاحها', 'تصميم الشعار', 'تعيين الموظفين', 'بيع الأجهزة'], correctAnswer: 'استكشاف الأعطال وإصلاحها', topic: 'الهندسة', difficulty: 2 },
  { id: 'u24-2', unitId: 'u24', type: 'match_pairs', promptAr: 'طابق مصطلحات الأنظمة', pairs: [{ id: 'e5', en: 'Latency', ar: 'زمن الاستجابة' }, { id: 'e6', en: 'Backup', ar: 'نسخة احتياطية' }, { id: 'e7', en: 'Bandwidth', ar: 'عرض النطاق' }, { id: 'e8', en: 'Reliability', ar: 'الموثوقية' }], correctAnswer: 'matched', topic: 'الهندسة', difficulty: 3 },
  { id: 'u24-3', unitId: 'u24', type: 'fill_blank', promptAr: 'We deployed the update without ___.', englishSentence: 'We deployed the update without ___.', options: ['downtime', 'sunlight', 'coffee', 'weekend'], correctAnswer: 'downtime', topic: 'الهندسة', difficulty: 3 },
  { id: 'u24-4', unitId: 'u24', type: 'word_order', promptAr: 'رتّب: "اختبرنا النظام تحت ضغط عالٍ"', options: ['We', 'tested', 'the', 'system', 'under', 'high', 'load'], correctAnswer: 'We tested the system under high load', topic: 'الهندسة', difficulty: 3 },
  { id: 'u24-5', unitId: 'u24', type: 'listen_type', promptAr: 'استمع واكتب', englishSentence: 'The server response time improved', correctAnswer: 'The server response time improved', topic: 'الهندسة', difficulty: 3 },

  // Unit 25: Negotiation
  { id: 'u25-1', unitId: 'u25', type: 'translate_mcq', promptAr: 'عبارة دبلوماسية للاختلاف في الرأي:', options: ['I see your point, however...', 'You are totally wrong!', 'That makes zero sense', 'Stop talking now'], correctAnswer: 'I see your point, however...', topic: 'الأعمال', difficulty: 2 },
  { id: 'u25-2', unitId: 'u25', type: 'word_bank', promptAr: 'كوّن: "نعتذر عن هذا الإزعاج"', options: ['We', 'apologize', 'for', 'the', 'inconvenience', 'happy'], correctAnswer: 'We apologize for the inconvenience', topic: 'الأعمال', difficulty: 3 },
  { id: 'u25-3', unitId: 'u25', type: 'fill_blank', promptAr: 'Let us meet halfway and reach a ___.', englishSentence: 'Let us meet halfway and reach a ___.', options: ['compromise', 'mistake', 'delay', 'refund'], correctAnswer: 'compromise', topic: 'الأعمال', difficulty: 3 },
  { id: 'u25-4', unitId: 'u25', type: 'match_pairs', promptAr: 'مطابقة التفاوض', pairs: [{ id: 'ng1', en: 'Proposal', ar: 'عرض / مقترح' }, { id: 'ng2', en: 'Warranty', ar: 'ضمان' }, { id: 'ng3', en: 'Refund', ar: 'استرداد مبلغ' }, { id: 'ng4', en: 'Agreement', ar: 'اتفاقية' }], correctAnswer: 'matched', topic: 'الأعمال', difficulty: 2 },
  { id: 'u25-5', unitId: 'u25', type: 'shadowing', promptAr: 'كرر بعفوية:', englishSentence: 'We appreciate your patience and loyalty', correctAnswer: 'We appreciate your patience and loyalty', topic: 'الأعمال', difficulty: 3 },

  // Unit 26 & 27: IELTS
  { id: 'u26-1', unitId: 'u26', type: 'translate_mcq', promptAr: 'مرادف أكاديمي لكلمة "Important":', options: ['Crucial', 'Tiny', 'Casual', 'Lazy'], correctAnswer: 'Crucial', topic: 'IELTS', difficulty: 3 },
  { id: 'u26-2', unitId: 'u26', type: 'match_pairs', promptAr: 'طابق مرادفات IELTS الذهبية', pairs: [{ id: 'ie1', en: 'Significant', ar: 'مهم / ملحوظ' }, { id: 'ie2', en: 'Fluctuate', ar: 'يتذبذب' }, { id: 'ie3', en: 'Inevitable', ar: 'حتمي' }, { id: 'ie4', en: 'Sustainable', ar: 'مستدام' }], correctAnswer: 'matched', topic: 'IELTS', difficulty: 3 },
  { id: 'u26-3', unitId: 'u26', type: 'fill_blank', promptAr: 'Sales experienced a sharp ___ in 2024.', englishSentence: 'Sales experienced a sharp ___ in 2024.', options: ['increase', 'angry', 'loudly', 'between'], correctAnswer: 'increase', topic: 'IELTS', difficulty: 3 },
  { id: 'u26-4', unitId: 'u26', type: 'listen_type', promptAr: 'استمع وسجّل الجملة الأكاديمية', englishSentence: 'Global temperatures are rising steadily', correctAnswer: 'Global temperatures are rising steadily', topic: 'IELTS', difficulty: 3 },
  { id: 'u26-5', unitId: 'u26', type: 'word_bank', promptAr: 'كوّن: "هذه الدراسة تسلّط الضوء على القضية"', options: ['This', 'study', 'highlights', 'the', 'main', 'issue', 'hides'], correctAnswer: 'This study highlights the main issue', topic: 'IELTS', difficulty: 3 },

  { id: 'u27-1', unitId: 'u27', type: 'fill_blank', promptAr: 'To ___, education shapes our future.', englishSentence: 'To ___, education shapes our future.', options: ['conclude', 'argue', 'stop', 'shout'], correctAnswer: 'conclude', topic: 'IELTS', difficulty: 3 },
  { id: 'u27-2', unitId: 'u27', type: 'translate_mcq', promptAr: 'أفضل بديل أكاديمي لـ "A lot of":', options: ['A wide range of', 'Tons of stuff', 'Heaps', 'Bunch of'], correctAnswer: 'A wide range of', topic: 'IELTS', difficulty: 3 },
  { id: 'u27-3', unitId: 'u27', type: 'word_order', promptAr: 'رتّب: "بعض الناس يرون أن التكنولوجيا مفيدة"', options: ['Some', 'people', 'argue', 'that', 'technology', 'is', 'beneficial'], correctAnswer: 'Some people argue that technology is beneficial', topic: 'IELTS', difficulty: 3 },
  { id: 'u27-4', unitId: 'u27', type: 'speak', promptAr: 'انطق إجابة Task 3:', englishSentence: 'In contrast, traditional methods remain valuable', correctAnswer: 'In contrast, traditional methods remain valuable', topic: 'IELTS', difficulty: 3 },
  { id: 'u27-5', unitId: 'u27', type: 'translate_free', promptAr: 'اكتب: "بشكل عام، الاتجاه صاعد"', correctAnswer: 'Overall, the trend is upward', topic: 'IELTS', difficulty: 3 },

  // Unit 28: Dialects
  { id: 'u28-1', unitId: 'u28', type: 'match_pairs', promptAr: 'طابق الكلمة الأمريكية بالبريطانية', pairs: [{ id: 'dl1', en: 'Elevator (US)', ar: 'Lift (UK)' }, { id: 'dl2', en: 'Apartment (US)', ar: 'Flat (UK)' }, { id: 'dl3', en: 'Vacation (US)', ar: 'Holiday (UK)' }, { id: 'dl4', en: 'Line (US)', ar: 'Queue (UK)' }], correctAnswer: 'matched', topic: 'اللهجات', difficulty: 2 },
  { id: 'u28-2', unitId: 'u28', type: 'translate_mcq', promptAr: 'ماذا تعني "Lift" في الإنجليزية البريطانية؟', options: ['مصعد', 'شقة', 'طريق', 'سيارة'], correctAnswer: 'مصعد', dialectUs: 'elevator', dialectUk: 'lift', dialectAu: 'lift', topic: 'اللهجات', difficulty: 2 },
  { id: 'u28-3', unitId: 'u28', type: 'fill_blank', promptAr: 'In London, people wait in a ___.', englishSentence: 'In London, people wait in a ___.', options: ['queue', 'couch', 'faucet', 'closet'], correctAnswer: 'queue', topic: 'اللهجات', difficulty: 2 },
  { id: 'u28-4', unitId: 'u28', type: 'listen_type', promptAr: 'استمع واكتب', englishSentence: 'We rented a flat near the station', correctAnswer: 'We rented a flat near the station', topic: 'اللهجات', difficulty: 2 },
  { id: 'u28-5', unitId: 'u28', type: 'shadowing', promptAr: 'كرر:', englishSentence: 'Could I have the bill please?', correctAnswer: 'Could I have the bill please?', topic: 'اللهجات', difficulty: 2 },

  // Unit 29: Common Arabic Errors
  { id: 'u29-1', unitId: 'u29', type: 'translate_mcq', promptAr: 'أي جملة صحيحة؟', options: ['I went home early', 'I went to home early', 'I go to home yesterday', 'I gone home'], correctAnswer: 'I went home early', grammarTip: 'home لا يسبقها حرف الجر to.', topic: 'الأخطاء الشائعة', difficulty: 2 },
  { id: 'u29-2', unitId: 'u29', type: 'fill_blank', promptAr: 'Can you ___ me a favor?', englishSentence: 'Can you ___ me a favor?', options: ['do', 'make', 'take', 'have'], correctAnswer: 'do', grammarTip: 'نقول do a favor وليس make a favor.', topic: 'الأخطاء الشائعة', difficulty: 2 },
  { id: 'u29-3', unitId: 'u29', type: 'fill_blank', promptAr: 'I was really ___ during the long movie.', englishSentence: 'I was really ___ during the long movie.', options: ['bored', 'boring', 'bore', 'bores'], correctAnswer: 'bored', grammarTip: 'bored للشعور، وboring للمُسبب.', topic: 'الأخطاء الشائعة', difficulty: 2 },
  { id: 'u29-4', unitId: 'u29', type: 'fill_blank', promptAr: 'He is married ___ a doctor.', englishSentence: 'He is married ___ a doctor.', options: ['to', 'with', 'for', 'at'], correctAnswer: 'to', topic: 'الأخطاء الشائعة', difficulty: 2 },
  { id: 'u29-5', unitId: 'u29', type: 'translate_free', promptAr: 'صحّح واكتب: "She don’t like coffee"', correctAnswer: 'She does not like coffee', topic: 'الأخطاء الشائعة', difficulty: 2 },

  // Unit 30: Grand Finale
  { id: 'u30-1', unitId: 'u30', type: 'translate_mcq', promptAr: 'أقوى صياغة لـ "على الرغم من الصعوبات، نجحنا":', options: ['Despite the challenges, we succeeded', 'Because challenges, we fail', 'Despite of we succeed', 'Although challenges, we success'], correctAnswer: 'Despite the challenges, we succeeded', topic: 'IELTS', difficulty: 3 },
  { id: 'u30-2', unitId: 'u30', type: 'word_bank', promptAr: 'كوّن: "الاستمرارية هي مفتاح الإتقان"', options: ['Consistency', 'is', 'the', 'key', 'to', 'mastery', 'luck'], correctAnswer: 'Consistency is the key to mastery', topic: 'المصطلحات', difficulty: 3 },
  { id: 'u30-3', unitId: 'u30', type: 'match_pairs', promptAr: 'مطابقة التتويج', pairs: [{ id: 'fn1', en: 'Mastery', ar: 'إتقان' }, { id: 'fn2', en: 'Fluency', ar: 'طلاقة' }, { id: 'fn3', en: 'Confidence', ar: 'ثقة بالنفس' }, { id: 'fn4', en: 'Achievement', ar: 'إنجاز' }], correctAnswer: 'matched', topic: 'IELTS', difficulty: 3 },
  { id: 'u30-4', unitId: 'u30', type: 'listen_type', promptAr: 'استمع واكتب الجملة الختامية', englishSentence: 'Every small step brings real progress', correctAnswer: 'Every small step brings real progress', topic: 'المصطلحات', difficulty: 3 },
  { id: 'u30-5', unitId: 'u30', type: 'speak', promptAr: 'اقرأ بفخر:', englishSentence: 'I am proud of my English progress', correctAnswer: 'I am proud of my English progress', topic: 'النطق والتعارف', difficulty: 2 },
  { id: 'u30-6', unitId: 'u30', type: 'shadowing', promptAr: 'تحدي النطق الختامي:', englishSentence: 'Learning a new language opens new worlds', correctAnswer: 'Learning a new language opens new worlds', topic: 'IELTS', difficulty: 3 },
];

export function getExercisesForUnit(unitId: string, hiddenTypes: string[] = []): Exercise[] {
  const unitItems = SEED_EXERCISES.filter((e) => e.unitId === unitId);
  const filtered = unitItems.filter((e) => !hiddenTypes.includes(e.type));
  return filtered.length >= 2 ? filtered : unitItems;
}

export const EXERCISE_TYPE_LABELS: Record<string, string> = {
  translate_mcq: 'اختيار ترجمة',
  translate_free: 'ترجمة حرة',
  word_bank: 'بنك الكلمات',
  listen_type: 'استمع واكتب',
  speak: 'تحدّث',
  fill_blank: 'أكمل الفراغ',
  match_pairs: 'طابق الأزواج',
  word_order: 'ترتيب بالسحب',
  shadowing: 'تظليل صوتي',
};

export const BUILTIN_DICTIONARY: Array<{ en: string; ar: string; translit: string; pos: string }> = [
  { en: 'Achievement', ar: 'إنجاز', translit: 'أتشيفمنت', pos: 'noun' },
  { en: 'Appointment', ar: 'موعد', translit: 'أبوينتمنت', pos: 'noun' },
  { en: 'Confidence', ar: 'ثقة', translit: 'كونفيدنس', pos: 'noun' },
  { en: 'Consistency', ar: 'استمرارية', translit: 'كونسيستنسي', pos: 'noun' },
  { en: 'Deadline', ar: 'موعد نهائي', translit: 'ديدلاين', pos: 'noun' },
  { en: 'Fluency', ar: 'طلاقة', translit: 'فلوينسي', pos: 'noun' },
  { en: 'Gratitude', ar: 'امتنان', translit: 'غراتيتود', pos: 'noun' },
  { en: 'Hospitality', ar: 'كرم الضيافة', translit: 'هوسبيتاليتي', pos: 'noun' },
  { en: 'Itinerary', ar: 'جدول الرحلة', translit: 'آيتينيراري', pos: 'noun' },
  { en: 'Knowledge', ar: 'معرفة', translit: 'نوليدج', pos: 'noun' },
  { en: 'Opportunity', ar: 'فرصة', translit: 'أوبورتيونيتي', pos: 'noun' },
  { en: 'Patience', ar: 'صبر', translit: 'بيشنس', pos: 'noun' },
  { en: 'Prescription', ar: 'وصفة طبية', translit: 'بريسكريبشن', pos: 'noun' },
  { en: 'Reschedule', ar: 'إعادة جدولة', translit: 'ريسكي جول', pos: 'verb' },
  { en: 'Sustainable', ar: 'مستدام', translit: 'ساستينابل', pos: 'adj' },
  { en: 'Troubleshooting', ar: 'استكشاف الأعطال', translit: 'ترابل شوتينغ', pos: 'noun' },
];
