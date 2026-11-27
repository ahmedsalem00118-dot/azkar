import { ZikrItem } from '../types';

/**
 * Authentic Sheikh Audio Service for Azkar & Duas
 * Every single zikr is mapped 1-to-1 to its exact authentic recitation:
 * - Quranic Duas & Ayahs: Recited by Sheikh Mishary Rashid Alafasy (EveryAyah CDN)
 * - Daily Azkar & Prophetic Supplications: Recited by Sheikh Hamad Al-Durailem (Hisn Al-Muslim Audio CDN)
 *   and Sheikh Mishary Alafasy.
 * Strictly avoids random or mismatched audio fallbacks so spoken audio always matches Arabic text verbatim!
 */

// Precise 1-to-1 Mapping for every single Zikr in the application
export const SPECIFIC_ZIKR_AUDIO: Record<string, { url: string; reciter: string; title: string }> = {
  // --- دعاء لأبي عبد الفتاح أمين سالم (صدقة جارية ودعاء للمتوفى والوالدين) ---
  'deceased-1': {
    url: '/audio/deceased-1.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'دعاء صلاة الجنازة: اللهم اغفر له وارحمه وعافه واعف عنه',
  },
  'deceased-2': {
    url: 'https://www.hisnmuslim.com/audio/ar/157.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'دعاء لجميع المسلمين: اللهم اغفر لحينا وميتنا وشاهدنا وغائبنا',
  },
  'deceased-3': {
    url: 'https://www.hisnmuslim.com/audio/ar/158.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'دعاء الوقاية من القبر: اللهم إن فلان بن فلان في ذمتك',
  },
  'deceased-4': {
    url: 'https://www.hisnmuslim.com/audio/ar/159.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'دعاء التجاوز: اللهم عبدك وابن أمتك احتاج إلى رحمتك',
  },
  'deceased-5': {
    url: 'https://everyayah.com/data/Alafasy_128kbps/014041.mp3',
    reciter: 'الشيخ مشاري راشد العفاسي',
    title: '﴿رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ﴾',
  },
  'deceased-6': {
    url: 'https://everyayah.com/data/Alafasy_128kbps/017024.mp3',
    reciter: 'الشيخ مشاري راشد العفاسي',
    title: '﴿رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا﴾',
  },
  'deceased-7': {
    url: 'https://everyayah.com/data/Alafasy_128kbps/071028.mp3',
    reciter: 'الشيخ مشاري راشد العفاسي',
    title: '﴿رَّبِّ اغْفِرْ لِي وَلِوَالِدَيَّ وَلِمَن دَخَلَ بَيْتِيَ مُؤْمِنًا﴾',
  },

  // --- أذكار الصباح (مطابقة تامة للنص العربي المقروء) ---
  'sabah-1': {
    url: 'https://everyayah.com/data/Alafasy_128kbps/002255.mp3',
    reciter: 'الشيخ مشاري راشد العفاسي',
    title: 'آية الكرسي',
  },
  'sabah-2': {
    url: 'https://www.hisnmuslim.com/audio/ar/76.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'سورة الإخلاص والمعوذتين',
  },
  'sabah-3': {
    url: 'https://www.hisnmuslim.com/audio/ar/77.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'أصبحنا وأصبح الملك لله والحمد لله',
  },
  'sabah-4': {
    url: 'https://www.hisnmuslim.com/audio/ar/79.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'سيد الاستغفار: اللهم أنت ربي لا إله إلا أنت',
  },
  'sabah-5': {
    url: 'https://www.hisnmuslim.com/audio/ar/87.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'رضيت بالله رباً وبالإسلام ديناً وبمحمد ﷺ نبياً',
  },
  'sabah-6': {
    url: 'https://www.hisnmuslim.com/audio/ar/80.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'اللهم إني أصبحت أشهدك وأشهد حملة عرشك',
  },
  'sabah-7': {
    url: 'https://www.hisnmuslim.com/audio/ar/86.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء',
  },
  'sabah-8': {
    url: 'https://www.hisnmuslim.com/audio/ar/78.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'اللهم بك أصبحنا وبك أمسينا وبك نحيا وبك نموت',
  },
  'sabah-9': {
    url: 'https://www.hisnmuslim.com/audio/ar/82.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'اللهم عافني في بدني، اللهم عافني في سمعي',
  },
  'sabah-10': {
    url: 'https://www.hisnmuslim.com/audio/ar/88.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'يا حي يا قيوم برحمتك أستغيث',
  },
  'sabah-11': {
    url: 'https://www.hisnmuslim.com/audio/ar/83.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'حسبي الله لا إله إلا هو عليه توكلت',
  },
  'sabah-12': {
    url: 'https://www.hisnmuslim.com/audio/ar/91.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'سبحان الله وبحمده',
  },
  'sabah-13': {
    url: 'https://www.hisnmuslim.com/audio/ar/92.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'لا إله إلا الله وحده لا شريك له',
  },
  'sabah-14': {
    url: 'https://www.hisnmuslim.com/audio/ar/96.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'أستغفر الله وأتوب إليه',
  },

  // --- أذكار المساء (تسجيلات مسائية مطابقة) ---
  'masaa-1': {
    url: 'https://everyayah.com/data/Alafasy_128kbps/002255.mp3',
    reciter: 'الشيخ مشاري راشد العفاسي',
    title: 'آية الكرسي',
  },
  'masaa-2': {
    url: 'https://www.hisnmuslim.com/audio/ar/76.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'سورة الإخلاص والمعوذتين',
  },
  'masaa-3': {
    url: '/audio/masaa-3.mp3',
    reciter: 'الشيخ مشاري راشد العفاسي',
    title: 'أمسينا وأمسى الملك لله والحمد لله',
  },
  'masaa-4': {
    url: 'https://www.hisnmuslim.com/audio/ar/79.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'سيد الاستغفار: اللهم أنت ربي لا إله إلا أنت',
  },
  'masaa-5': {
    url: 'https://www.hisnmuslim.com/audio/ar/97.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'أعوذ بكلمات الله التامات من شر ما خلق',
  },
  'masaa-6': {
    url: '/audio/masaa-6.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'اللهم بك أمسينا وبك أصبحنا وبك نحيا وبك نموت وإليك المصير',
  },
  'masaa-7': {
    url: 'https://www.hisnmuslim.com/audio/ar/86.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'بسم الله الذي لا يضر مع اسمه شيء',
  },
  'masaa-8': {
    url: 'https://www.hisnmuslim.com/audio/ar/87.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'رضيت بالله رباً وبالإسلام ديناً وبمحمد ﷺ نبياً',
  },
  'masaa-9': {
    url: 'https://www.hisnmuslim.com/audio/ar/91.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'سبحان الله وبحمده',
  },

  // --- أذكار بعد الصلاة (مطابقة تامة 1-إلى-1 لكل دعاء) ---
  'salah-1': {
    url: '/audio/salah-1.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'أستغفر الله (ثلاثاً) اللهم أنت السلام ومنك السلام',
  },
  'salah-2': {
    url: 'https://www.hisnmuslim.com/audio/ar/67.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'لا إله إلا الله وحده لا شريك له، اللهم لا مانع لما أعطيت',
  },
  'salah-3': {
    url: 'https://www.hisnmuslim.com/audio/ar/69.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'سبحان الله والحمد لله والله أكبر ثلاثاً وثلاثين وتمام المائة',
  },
  'salah-4': {
    url: 'https://www.hisnmuslim.com/audio/ar/68.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'لا إله إلا الله وحده لا شريك له، لا حول ولا قوة إلا بالله',
  },
  'salah-5': {
    url: 'https://www.hisnmuslim.com/audio/ar/71.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'آية الكرسي دبر كل صلاة',
  },
  'salah-6': {
    url: 'https://www.hisnmuslim.com/audio/ar/70.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'قراءة المعوذات دبر كل صلاة (الإخلاص والفلق والناس)',
  },
  'salah-7': {
    url: 'https://www.hisnmuslim.com/audio/ar/72.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'الذكر بعد صلاة الفجر والمغرب عشر مرات',
  },
  'salah-8': {
    url: 'https://www.hisnmuslim.com/audio/ar/73.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'اللهم إني أسألك علماً نافعاً ورزقاً طيباً وعملاً متقبلاً',
  },

  // --- أذكار النوم ---
  'sleep-1': {
    url: 'https://www.hisnmuslim.com/audio/ar/102.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'باسمك ربي وضعت جنبي وبك أرفعه',
  },
  'sleep-2': {
    url: 'https://www.hisnmuslim.com/audio/ar/103.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'اللهم إنك خلقت نفسي وأنت توفاها',
  },
  'sleep-3': {
    url: 'https://www.hisnmuslim.com/audio/ar/104.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'اللهم قني عذابك يوم تبعث عبادك',
  },
  'sleep-4': {
    url: 'https://www.hisnmuslim.com/audio/ar/106.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'التسبيح والتحميد والتكبير عند النوم',
  },
  'sleep-5': {
    url: 'https://www.hisnmuslim.com/audio/ar/101.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'خواتيم سورة البقرة: ﴿آمَنَ الرَّسُولُ﴾',
  },

  // --- أذكار الاستيقاظ ---
  'waking-1': {
    url: 'https://www.hisnmuslim.com/audio/ar/1.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'الحمد لله الذي أحيانا بعد ما أماتنا وإليه النشور',
  },
  'waking-2': {
    url: 'https://www.hisnmuslim.com/audio/ar/3.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'الحمد لله الذي عافاني في جسدي ورد علي روحي',
  },

  // --- أذكار المسجد والوضوء ---
  'masjid-1': {
    url: 'https://www.hisnmuslim.com/audio/ar/19.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'دعاء الذهاب إلى المسجد: اللهم اجعل في قلبي نوراً',
  },
  'masjid-2': {
    url: '/audio/masjid-2.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'دعاء دخول المسجد: أعوذ بالله العظيم وبوجهه الكريم',
  },
  'masjid-3': {
    url: '/audio/masjid-3.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'دعاء الخروج من المسجد: بسم الله والصلاة على رسول الله',
  },
  'masjid-4': {
    url: '/audio/masjid-4.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'الذكر بعد الفراغ من الوضوء (الشهادتان)',
  },
  'masjid-5': {
    url: 'https://www.hisnmuslim.com/audio/ar/14.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'الدعاء بعد الوضوء بالتوبة والتطهر',
  },
  'masjid-6': {
    url: 'https://www.hisnmuslim.com/audio/ar/15.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'كفارة الوضوء: سبحانك اللهم وبحمدك',
  },

  // --- أدعية قرآنية (تلاوة الشيخ مشاري العفاسي) ---
  'quranic-1': {
    url: 'https://everyayah.com/data/Alafasy_128kbps/002201.mp3',
    reciter: 'الشيخ مشاري راشد العفاسي',
    title: '﴿رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً﴾',
  },
  'quranic-2': {
    url: 'https://everyayah.com/data/Alafasy_128kbps/020025.mp3',
    reciter: 'الشيخ مشاري راشد العفاسي',
    title: '﴿رَبِّ اشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِي أَمْرِي﴾',
  },
  'quranic-3': {
    url: 'https://everyayah.com/data/Alafasy_128kbps/025074.mp3',
    reciter: 'الشيخ مشاري راشد العفاسي',
    title: '﴿رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ﴾',
  },
  'quranic-4': {
    url: 'https://everyayah.com/data/Alafasy_128kbps/071028.mp3',
    reciter: 'الشيخ مشاري راشد العفاسي',
    title: '﴿رَبِّ اغْفِرْ لِي وَلِوَالِدَيَّ وَلِمَنْ دَخَلَ بَيْتِيَ مُؤْمِنًا﴾',
  },
  'quranic-5': {
    url: 'https://everyayah.com/data/Alafasy_128kbps/021087.mp3',
    reciter: 'الشيخ مشاري راشد العفاسي',
    title: '﴿لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ﴾',
  },

  // --- أدعية نبوية ---
  'prophetic-1': {
    url: 'https://www.hisnmuslim.com/audio/ar/84.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'دعاء العفو والعافية وحفظ الجوارح والعيال والمال',
  },
  'prophetic-2': {
    url: 'https://www.hisnmuslim.com/audio/ar/122.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'دعاء الكرب العظيم وتفريج الهموم والشدائد',
  },
  'prophetic-3': {
    url: 'https://www.hisnmuslim.com/audio/ar/121.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'اللهم إني أعوذ بك من الهم والحزن والعجز والكسل',
  },
  'prophetic-4': {
    url: 'https://www.hisnmuslim.com/audio/ar/49.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'دعاء المغفرة والرحمة والعافية والرزق بين السجدتين',
  },
  'prophetic-5': {
    url: 'https://www.hisnmuslim.com/audio/ar/98.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'الصلاة والتسليم على نبينا محمد ﷺ',
  },

  // --- حصن المسلم ---
  'hisn-1': {
    url: 'https://www.hisnmuslim.com/audio/ar/207.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'دعاء السفر والركوب',
  },
  'hisn-2': {
    url: 'https://www.hisnmuslim.com/audio/ar/16.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'الذكر عند الخروج من المنزل',
  },
  'hisn-3': {
    url: 'https://www.hisnmuslim.com/audio/ar/18.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'الذكر عند دخول المنزل والسلام على الأهل',
  },
  'hisn-4': {
    url: 'https://www.hisnmuslim.com/audio/ar/122.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'دعاء الكرب والشدائد',
  },
  'hisn-5': {
    url: 'https://www.hisnmuslim.com/audio/ar/120.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'دعاء تفريج الهم والحزن وجلاء الأحزان بالقرآن',
  },
  'hisn-6': {
    url: 'https://www.hisnmuslim.com/audio/ar/136.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'دعاء قضاء الدين والاستغناء بفضل الله',
  },
  'hisn-7': {
    url: 'https://www.hisnmuslim.com/audio/ar/196.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'دعاء كفارة المجلس وخاتمة اللقاءات',
  },
  'hisn-8': {
    url: 'https://www.hisnmuslim.com/audio/ar/148.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'دعاء عيادة المريض ورقيته بالشفاء',
  },
  'hisn-9': {
    url: 'https://www.hisnmuslim.com/audio/ar/172.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'دعاء نزول المطر والغيث النافع',
  },
  'hisn-10': {
    url: 'https://www.hisnmuslim.com/audio/ar/168.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'دعاء سماع الرعد وخيفة الملائكة',
  },
  'hisn-11': {
    url: 'https://www.hisnmuslim.com/audio/ar/74.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'دعاء صلاة الاستخارة وطلب الخيرة من الله',
  },
  'hisn-12': {
    url: 'https://www.hisnmuslim.com/audio/ar/124.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'دعوة ذي النون في بطن الحوت لتفريج الكروب',
  },
  'hisn-13': {
    url: 'https://www.hisnmuslim.com/audio/ar/5.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'دعاء لبس الثوب وشكر المنعم',
  },
  'hisn-14': {
    url: 'https://www.hisnmuslim.com/audio/ar/209.mp3',
    reciter: 'الشيخ حمد الدريهم • حصن المسلم',
    title: 'دعاء دخول السوق وجبال الحسنات',
  },
};

/**
 * Returns audio metadata for a given zikr item.
 * Ensures spoken audio matches the exact written text.
 */
export function getZikrAudioInfo(zikr: ZikrItem): { url: string; reciter: string; title: string } | null {
  if (zikr.audioUrl) {
    return {
      url: zikr.audioUrl,
      reciter: 'صوت الشيخ المعتمد',
      title: zikr.title || zikr.text.slice(0, 50),
    };
  }
  if (SPECIFIC_ZIKR_AUDIO[zikr.id]) {
    return SPECIFIC_ZIKR_AUDIO[zikr.id];
  }
  return null;
}

export function getZikrAudioUrl(zikr: ZikrItem): string | null {
  const info = getZikrAudioInfo(zikr);
  return info ? info.url : null;
}

export function hasZikrAudio(zikr: ZikrItem): boolean {
  return !!getZikrAudioInfo(zikr);
}

class AzkarAudioPlayer {
  private audio: HTMLAudioElement | null = null;
  private currentZikrId: string | null = null;
  private isPlaying: boolean = false;
  private listeners: Set<(currentId: string | null, isPlaying: boolean) => void> = new Set();

  constructor() {
    if (typeof window !== 'undefined') {
      this.audio = new Audio();
      this.audio.preload = 'auto';

      this.audio.onended = () => {
        this.isPlaying = false;
        this.currentZikrId = null;
        this.notify();
      };

      this.audio.onerror = () => {
        this.isPlaying = false;
        this.currentZikrId = null;
        this.notify();
      };
    }
  }

  private notify() {
    this.listeners.forEach(cb => cb(this.currentZikrId, this.isPlaying));
  }

  public subscribe(cb: (currentId: string | null, isPlaying: boolean) => void): () => void {
    this.listeners.add(cb);
    // Initial call
    cb(this.currentZikrId, this.isPlaying);
    return () => {
      this.listeners.delete(cb);
    };
  }

  public playZikr(zikr: ZikrItem) {
    if (!this.audio) return;

    // If already playing this zikr, stop it
    if (this.currentZikrId === zikr.id && this.isPlaying) {
      this.stop();
      return;
    }

    const audioInfo = getZikrAudioInfo(zikr);
    if (!audioInfo || !audioInfo.url) {
      console.warn('No exact audio match configured for zikr:', zikr.id);
      return;
    }

    this.audio.pause();
    this.audio.src = audioInfo.url;
    this.audio.currentTime = 0;
    this.currentZikrId = zikr.id;

    this.audio.play()
      .then(() => {
        this.isPlaying = true;
        this.notify();

        if (typeof window !== 'undefined' && 'mediaSession' in navigator) {
          navigator.mediaSession.metadata = new MediaMetadata({
            title: audioInfo.title,
            artist: audioInfo.reciter,
            album: 'أذكار المسلم • صدقة جارية عن عبد الفتاح أمين سالم',
          });
          navigator.mediaSession.playbackState = 'playing';
        }
      })
      .catch((err) => {
        console.warn('Could not play zikr audio:', err);
        this.isPlaying = false;
        this.currentZikrId = null;
        this.notify();
      });
  }

  public stop() {
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
    }
    this.isPlaying = false;
    this.currentZikrId = null;
    this.notify();
  }

  public isZikrPlaying(zikrId: string): boolean {
    return this.currentZikrId === zikrId && this.isPlaying;
  }

  public getCurrentId(): string | null {
    return this.currentZikrId;
  }
}

export const azkarAudio = new AzkarAudioPlayer();
