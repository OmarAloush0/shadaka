const QURAN_API = 'https://api.alquran.cloud/v1'
const AUDIO_CDN = 'https://cdn.islamic.network/quran/audio/128'

export interface Surah {
  number: number
  name: string
  englishName: string
  numberOfAyahs: number
}

export interface Ayah {
  number: number
  numberInSurah: number
  text: string
  audio?: string
  translation?: string
}

export interface Reciter {
  id: string
  nameAr: string
  identifier: string
  type: 'murattal' | 'mujawwad'
  country?: string
}

// ===== 60+ قارئ مشهور =====
export const RECITERS: Reciter[] = [
  // ── مرتّل ──
  { id: 'r1',  nameAr: 'ياسر الدوسري',              identifier: 'ar.yasseraldossary',           type: 'murattal', country: '🇸🇦' },
  { id: 'r2',  nameAr: 'ماهر المعيقلي',              identifier: 'ar.mahermuaiqly',              type: 'murattal', country: '🇸🇦' },
  { id: 'r3',  nameAr: 'مشاري راشد العفاسي',         identifier: 'ar.alafasy',                   type: 'murattal', country: '🇰🇼' },
  { id: 'r4',  nameAr: 'أحمد العجمي',                identifier: 'ar.ahmadajamy',                type: 'murattal', country: '🇸🇦' },
  { id: 'r5',  nameAr: 'عبد الباسط عبد الصمد (مرتل)', identifier: 'ar.abdulbasitmurattal',        type: 'murattal', country: '🇪🇬' },
  { id: 'r6',  nameAr: 'سعد الغامدي',                identifier: 'ar.saoodshuraym',              type: 'murattal', country: '🇸🇦' },
  { id: 'r7',  nameAr: 'ناصر القطامي',               identifier: 'ar.nasserqatami',              type: 'murattal', country: '🇸🇦' },
  { id: 'r8',  nameAr: 'سعود الشريم',                identifier: 'ar.saudshuraym',               type: 'murattal', country: '🇸🇦' },
  { id: 'r9',  nameAr: 'عبد الرحمن السديس',           identifier: 'ar.abdurrahmaansudais',        type: 'murattal', country: '🇸🇦' },
  { id: 'r10', nameAr: 'خالد الجليل',                identifier: 'ar.khalidaljileel',            type: 'murattal', country: '🇸🇦' },
  { id: 'r11', nameAr: 'هاني الرفاعي',               identifier: 'ar.hanirifai',                 type: 'murattal', country: '🇸🇦' },
  { id: 'r12', nameAr: 'محمد أيوب',                  identifier: 'ar.muhammadayyoub',            type: 'murattal', country: '🇸🇦' },
  { id: 'r13', nameAr: 'علي الحذيفي',                identifier: 'ar.aliabdurrahmanalhuthaify',  type: 'murattal', country: '🇸🇦' },
  { id: 'r14', nameAr: 'فارس عباد',                  identifier: 'ar.faresabbad',                type: 'murattal', country: '🇸🇦' },
  { id: 'r15', nameAr: 'محمود الحصري (مرتل)',          identifier: 'ar.husary',                    type: 'murattal', country: '🇪🇬' },
  { id: 'r16', nameAr: 'محمد صديق المنشاوي (مرتل)',   identifier: 'ar.minshawi',                  type: 'murattal', country: '🇪🇬' },
  { id: 'r17', nameAr: 'عبد الله المطرود',            identifier: 'ar.abdullahmatrood',           type: 'murattal', country: '🇸🇦' },
  { id: 'r18', nameAr: 'بندر بليلة',                 identifier: 'ar.bandarbaleela',             type: 'murattal', country: '🇸🇦' },
  { id: 'r19', nameAr: 'صلاح بوخاطر',               identifier: 'ar.salahbutayri',              type: 'murattal', country: '🇸🇦' },
  { id: 'r20', nameAr: 'وليد الدليجان',               identifier: 'ar.waleedaldligan',            type: 'murattal', country: '🇸🇦' },
  { id: 'r21', nameAr: 'إبراهيم الأخضر',              identifier: 'ar.ibrahimakhdar',             type: 'murattal', country: '🇸🇦' },
  { id: 'r22', nameAr: 'أكرم العلاقمي',               identifier: 'ar.akramalalaqmi',             type: 'murattal', country: '🇾🇪' },
  { id: 'r23', nameAr: 'عبد الله بصفر',               identifier: 'ar.abdullahbasfar',            type: 'murattal', country: '🇸🇦' },
  { id: 'r24', nameAr: 'محمد جبريل',                 identifier: 'ar.muhammadjibreel',           type: 'murattal', country: '🇪🇬' },
  { id: 'r25', nameAr: 'عمر القزابري',                identifier: 'ar.omarqazabri',               type: 'murattal', country: '🇲🇦' },
  { id: 'r26', nameAr: 'أحمد الحواشي',               identifier: 'ar.ahmadhawashi',              type: 'murattal', country: '🇸🇦' },
  { id: 'r27', nameAr: 'توفيق الصائغ',               identifier: 'ar.tawfeeqassaigh',            type: 'murattal', country: '🇸🇦' },
  { id: 'r28', nameAr: 'ماجد الزامل',                identifier: 'ar.majidzamil',                type: 'murattal', country: '🇸🇦' },
  { id: 'r29', nameAr: 'خالد القحطاني',               identifier: 'ar.khaledqahtani',             type: 'murattal', country: '🇸🇦' },
  { id: 'r30', nameAr: 'عبد الله الخليل',             identifier: 'ar.abdullahkhalil',            type: 'murattal', country: '🇸🇦' },
  { id: 'r31', nameAr: 'نبيل الرفاعي',               identifier: 'ar.nabilalrifai',              type: 'murattal', country: '🇸🇦' },
  { id: 'r32', nameAr: 'حسين آل الشيخ',              identifier: 'ar.hussainshikh',              type: 'murattal', country: '🇸🇦' },
  { id: 'r33', nameAr: 'طارق عبد الغني دعوب',         identifier: 'ar.tariqdawob',                type: 'murattal', country: '🇸🇾' },
  { id: 'r34', nameAr: 'عبد الودود حنيف',             identifier: 'ar.abdulwadudhanif',           type: 'murattal', country: '🇵🇰' },
  { id: 'r35', nameAr: 'أبو بكر الشاطري',             identifier: 'ar.shaatree',                  type: 'murattal', country: '🇸🇦' },
  { id: 'r36', nameAr: 'عادل ريان',                  identifier: 'ar.adilrayan',                 type: 'murattal', country: '🇸🇦' },
  { id: 'r37', nameAr: 'حمد الدغريري',               identifier: 'ar.hamdandaghreeri',           type: 'murattal', country: '🇸🇦' },
  { id: 'r38', nameAr: 'الزين محمد أحمد',             identifier: 'ar.alzain',                    type: 'murattal', country: '🇸🇩' },
  { id: 'r39', nameAr: 'نور الدين الصابر',             identifier: 'ar.nooreddinesaber',           type: 'murattal', country: '🇩🇿' },
  { id: 'r40', nameAr: 'عبد الرشيد صوفي',             identifier: 'ar.abdulrashidsufi',           type: 'murattal', country: '🇲🇾' },

  // ── مجوّد ──
  { id: 'j1',  nameAr: 'عبد الباسط عبد الصمد (مجود)', identifier: 'ar.abdulbasit',                type: 'mujawwad', country: '🇪🇬' },
  { id: 'j2',  nameAr: 'محمود الحصري (مجود)',          identifier: 'ar.husarymujawwad',            type: 'mujawwad', country: '🇪🇬' },
  { id: 'j3',  nameAr: 'المنشاوي (مجود)',              identifier: 'ar.minshawimurattal',          type: 'mujawwad', country: '🇪🇬' },
  { id: 'j4',  nameAr: 'مصطفى إسماعيل',               identifier: 'ar.mustafaismail',             type: 'mujawwad', country: '🇪🇬' },
  { id: 'j5',  nameAr: 'إبراهيم الشخشير',              identifier: 'ar.ibrahimshakhshir',          type: 'mujawwad', country: '🇪🇬' },
  { id: 'j6',  nameAr: 'محمد رفعت',                   identifier: 'ar.muhammadrifat',             type: 'mujawwad', country: '🇪🇬' },
  { id: 'j7',  nameAr: 'كامل يوسف البهتيمي',           identifier: 'ar.kamelbahtimi',              type: 'mujawwad', country: '🇪🇬' },
  { id: 'j8',  nameAr: 'حمدي الزامل',                 identifier: 'ar.hamdizamil',                type: 'mujawwad', country: '🇸🇦' },
  { id: 'j9',  nameAr: 'الشحات محمد أنور',             identifier: 'ar.shahatanwar',               type: 'mujawwad', country: '🇪🇬' },
  { id: 'j10', nameAr: 'السيد متولي عبد العال',         identifier: 'ar.abdulaal',                  type: 'mujawwad', country: '🇪🇬' },
]

// ===== 10 خطوط =====
export const QURAN_FONTS = [
  { id: 'scheherazade', nameAr: 'شهرزاد العثماني',    cssFamily: "'Scheherazade New', serif",      googleFont: 'Scheherazade+New:wght@400;700' },
  { id: 'amiri-quran',  nameAr: 'أميري قرآن (مصحفي)', cssFamily: "'Amiri Quran', serif",           googleFont: 'Amiri+Quran' },
  { id: 'amiri',        nameAr: 'أميري الكلاسيكي',    cssFamily: "'Amiri', serif",                 googleFont: 'Amiri:wght@400;700' },
  { id: 'noto-naskh',   nameAr: 'نوتو نسخ (حديث)',    cssFamily: "'Noto Naskh Arabic', serif",     googleFont: 'Noto+Naskh+Arabic:wght@400;700' },
  { id: 'lateef',       nameAr: 'لطيف (رشيق)',         cssFamily: "'Lateef', serif",                googleFont: 'Lateef:wght@400;700' },
  { id: 'cairo',        nameAr: 'القاهرة (عصري)',      cssFamily: "'Cairo', sans-serif",            googleFont: 'Cairo:wght@700;900' },
  { id: 'tajawal',      nameAr: 'تجوال (بسيط)',        cssFamily: "'Tajawal', sans-serif",          googleFont: 'Tajawal:wght@700;900' },
  { id: 'reem-kufi',    nameAr: 'ريم كوفي',           cssFamily: "'Reem Kufi', sans-serif",        googleFont: 'Reem+Kufi:wght@400;700' },
  { id: 'aref-ruqaa',   nameAr: 'عارف رقعة',          cssFamily: "'Aref Ruqaa', serif",            googleFont: 'Aref+Ruqaa:wght@400;700' },
  { id: 'noto-kufi',    nameAr: 'نوتو كوفي',          cssFamily: "'Noto Kufi Arabic', sans-serif", googleFont: 'Noto+Kufi+Arabic:wght@400;700' },
]

// ===== الترجمات =====
export const TRANSLATIONS = [
  { id: 'en.sahih',      name: 'Saheeh International (English)' },
  { id: 'en.pickthall',  name: 'Pickthall (English)'            },
  { id: 'en.yusufali',   name: 'Yusuf Ali (English)'            },
  { id: 'ar.muyassar',   name: 'الميسر (عربي)'                  },
  { id: 'fr.hamidullah', name: 'Hamidullah (Français)'          },
  { id: 'tr.diyanet',    name: 'Diyanet (Türkçe)'               },
  { id: 'ur.jalandhry',  name: 'Jalandhry (اردو)'               },
  { id: 'id.indonesian', name: 'Bahasa Indonesia'               },
]

// ===== API =====
export async function fetchSurahs(): Promise<Surah[]> {
  try {
    const res  = await fetch(`${QURAN_API}/surah`)
    const data = await res.json()
    return data.data.map((s: any) => ({
      number: s.number, name: s.name,
      englishName: s.englishName, numberOfAyahs: s.numberOfAyahs,
    }))
  } catch { return FALLBACK_SURAHS }
}

export async function fetchAyahs(
  surahNumber: number,
  fromAyah: number,
  toAyah: number,
  reciterIdentifier: string,
  translationId?: string,
): Promise<Ayah[]> {
  try {
    const arabicRes  = await fetch(`${QURAN_API}/surah/${surahNumber}/ar.quranComplex`)
    const arabicData = await arabicRes.json()
    let translations: any[] = []
    if (translationId) {
      const transRes  = await fetch(`${QURAN_API}/surah/${surahNumber}/${translationId}`)
      const transData = await transRes.json()
      translations    = transData.data?.ayahs || []
    }
    return arabicData.data.ayahs
      .filter((a: any) => a.numberInSurah >= fromAyah && a.numberInSurah <= toAyah)
      .map((a: any) => ({
        number: a.number, numberInSurah: a.numberInSurah, text: a.text,
        audio: `/api/proxy?url=${encodeURIComponent(`${AUDIO_CDN}/${reciterIdentifier}/${a.number}.mp3`)}`,
        translation: translations[a.numberInSurah - 1]?.text || '',
      }))
  } catch { return [] }
}

export const FALLBACK_SURAHS: Surah[] = [
  { number: 1,   name: 'الفاتحة',  englishName: 'Al-Faatiha',   numberOfAyahs: 7   },
  { number: 2,   name: 'البقرة',   englishName: 'Al-Baqara',    numberOfAyahs: 286 },
  { number: 3,   name: 'آل عمران', englishName: 'Aal-i-Imraan', numberOfAyahs: 200 },
  { number: 18,  name: 'الكهف',    englishName: 'Al-Kahf',      numberOfAyahs: 110 },
  { number: 36,  name: 'يس',       englishName: 'Yaseen',       numberOfAyahs: 83  },
  { number: 55,  name: 'الرحمن',   englishName: 'Ar-Rahmaan',   numberOfAyahs: 78  },
  { number: 56,  name: 'الواقعة',  englishName: 'Al-Waaqia',    numberOfAyahs: 96  },
  { number: 67,  name: 'الملك',    englishName: 'Al-Mulk',      numberOfAyahs: 30  },
  { number: 78,  name: 'النبأ',    englishName: 'An-Naba',      numberOfAyahs: 40  },
  { number: 112, name: 'الإخلاص',  englishName: 'Al-Ikhlaas',   numberOfAyahs: 4   },
  { number: 113, name: 'الفلق',    englishName: 'Al-Falaq',     numberOfAyahs: 5   },
  { number: 114, name: 'الناس',    englishName: 'An-Naas',      numberOfAyahs: 6   },
]
