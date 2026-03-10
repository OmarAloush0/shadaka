'use client'

export interface CanvasSettings {
  arabicText: string
  translationText: string
  arabicColor: string
  arabicShadowColor: string
  shadowStrength: number
  translationColor: string
  translationShadowColor: string
  fontSize: number
  translationFontSize: number
  showTranslation: boolean
  animationType: 'fade' | 'slide' | 'zoom' | 'none'
  animationIntensity: number
  waveformColor: string
  waveformY: number
  showSurahName: boolean
  surahName: string
  surahNameY: number
  aspectRatio: '16:9' | '9:16' | '1:1' | '4:5'
  reverb: boolean
  arabicFontFamily: string
  arabicX: number
  arabicY: number
  translationX: number
  translationY: number
}

export const DEFAULT_SETTINGS: CanvasSettings = {
  arabicText: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
  translationText: 'In the name of Allah, the Entirely Merciful, the Especially Merciful',
  arabicColor: '#ffffff',
  arabicShadowColor: '#000000',
  shadowStrength: 25,
  translationColor: '#e5e7eb',
  translationShadowColor: '#000000',
  fontSize: 85,
  translationFontSize: 40,
  showTranslation: true,
  animationType: 'fade',
  animationIntensity: 12,
  waveformColor: '#ffffff',
  waveformY: 16,
  showSurahName: false,
  surahName: 'الفاتحة',
  surahNameY: 95,
  aspectRatio: '16:9',
  reverb: false,
  arabicFontFamily: "'Scheherazade New', serif",
  arabicX: 50,
  arabicY: 45,
  translationX: 50,
  translationY: 65,
}

// ===== QUALITY PRESETS =====
export interface QualityPreset {
  id: string
  label: string
  labelAr: string
  badge: string
  badgeColor: string
  width: number
  height: number
  fps: number
  bitrateMbps: number   // video bitrate
  audioBitrate: number  // kbps
  description: string
}

export function getQualityPresets(aspectRatio: string): QualityPreset[] {
  const dims = getBaseDimensions(aspectRatio)
  const w = dims.width
  const h = dims.height

  return [
    {
      id: 'low',
      label: '480p',
      labelAr: 'منخفضة',
      badge: 'SD',
      badgeColor: '#6b7280',
      width: Math.round(w * 0.25),
      height: Math.round(h * 0.25),
      fps: 24,
      bitrateMbps: 1.5,
      audioBitrate: 96,
      description: 'مناسبة للواتساب والمشاركة السريعة',
    },
    {
      id: 'medium',
      label: '720p',
      labelAr: 'متوسطة',
      badge: 'HD',
      badgeColor: '#2563eb',
      width: Math.round(w * 0.375),
      height: Math.round(h * 0.375),
      fps: 30,
      bitrateMbps: 4,
      audioBitrate: 128,
      description: 'مناسبة لفيسبوك وتويتر',
    },
    {
      id: 'high',
      label: '1080p',
      labelAr: 'عالية',
      badge: 'FHD',
      badgeColor: '#7c3aed',
      width: w,
      height: h,
      fps: 30,
      bitrateMbps: 8,
      audioBitrate: 192,
      description: 'مناسبة لليوتيوب والإنستاجرام',
    },
    {
      id: 'ultra',
      label: '4K',
      labelAr: 'فائقة',
      badge: '4K',
      badgeColor: '#dc2626',
      width: w * 2,
      height: h * 2,
      fps: 60,
      bitrateMbps: 25,
      audioBitrate: 320,
      description: 'أعلى جودة — للنشر الاحترافي',
    },
  ]
}

// حساب حجم الملف المتوقع بالـ MB
export function estimateFileSizeMB(quality: QualityPreset, durationSeconds: number): number {
  const videoBytes = (quality.bitrateMbps * 1_000_000 / 8) * durationSeconds
  const audioBytes = (quality.audioBitrate * 1000 / 8) * durationSeconds
  const totalMB    = (videoBytes + audioBytes) / (1024 * 1024)
  return Math.round(totalMB * 10) / 10
}

// حساب عدد الفريمات
export function estimateFrames(quality: QualityPreset, durationSeconds: number): number {
  return quality.fps * durationSeconds
}

function getBaseDimensions(aspectRatio: string): { width: number; height: number } {
  const map: Record<string, { width: number; height: number }> = {
    '16:9': { width: 1920, height: 1080 },
    '9:16': { width: 1080, height: 1920 },
    '1:1':  { width: 1080, height: 1080 },
    '4:5':  { width: 1080, height: 1350 },
  }
  return map[aspectRatio] || map['16:9']
}

export function getDimensions(aspectRatio: string) {
  return getBaseDimensions(aspectRatio)
}

// ===== PLATFORM PRESETS =====
export const PLATFORM_PRESETS = [
  {
    id: 'youtube',        name: 'يوتيوب',       icon: '▶', color: '#FF0000', ratio: '16:9' as const,
    formats: [
      { label: 'شورت (60 ث)',  seconds: 60,  ayahsPerMin: 3 },
      { label: 'فيديو (5 د)',  seconds: 300, ayahsPerMin: 3 },
      { label: 'فيديو (10 د)', seconds: 600, ayahsPerMin: 3 },
    ],
  },
  {
    id: 'tiktok',         name: 'تيك توك',      icon: '♪', color: '#010101', ratio: '9:16' as const,
    formats: [
      { label: '15 ثانية',  seconds: 15,  ayahsPerMin: 5 },
      { label: '30 ثانية',  seconds: 30,  ayahsPerMin: 4 },
      { label: '60 ثانية',  seconds: 60,  ayahsPerMin: 4 },
      { label: '3 دقائق',   seconds: 180, ayahsPerMin: 3 },
    ],
  },
  {
    id: 'instagram-reel', name: 'إنستا ريلز',   icon: '◎', color: '#E1306C', ratio: '9:16' as const,
    formats: [
      { label: '15 ثانية',  seconds: 15,  ayahsPerMin: 5 },
      { label: '30 ثانية',  seconds: 30,  ayahsPerMin: 4 },
      { label: '90 ثانية',  seconds: 90,  ayahsPerMin: 3 },
    ],
  },
  {
    id: 'instagram-post', name: 'إنستا بوست',   icon: '⬜', color: '#833AB4', ratio: '1:1'  as const,
    formats: [
      { label: '30 ثانية',  seconds: 30,  ayahsPerMin: 3 },
      { label: '60 ثانية',  seconds: 60,  ayahsPerMin: 3 },
    ],
  },
  {
    id: 'facebook',       name: 'فيسبوك',       icon: 'f', color: '#1877F2', ratio: '16:9' as const,
    formats: [
      { label: 'ريلز (30 ث)',  seconds: 30,  ayahsPerMin: 4 },
      { label: 'فيديو (3 د)',  seconds: 180, ayahsPerMin: 3 },
      { label: 'فيديو (10 د)', seconds: 600, ayahsPerMin: 3 },
    ],
  },
  {
    id: 'twitter',        name: 'تويتر / X',    icon: '✕', color: '#1DA1F2', ratio: '16:9' as const,
    formats: [
      { label: '30 ثانية',  seconds: 30,  ayahsPerMin: 4 },
      { label: '2 دقيقة',   seconds: 120, ayahsPerMin: 3 },
    ],
  },
]

// ===== DRAW FRAME =====
export function drawFrame(
  canvas: HTMLCanvasElement,
  settings: CanvasSettings,
  bgImageEl: HTMLImageElement | null,
  progress = 0.5,
) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const W = canvas.width, H = canvas.height

  // Background
  if (bgImageEl) {
    const ir = bgImageEl.width / bgImageEl.height
    const cr = W / H
    let sw = bgImageEl.width, sh = bgImageEl.height, sx = 0, sy = 0
    if (ir > cr) { sw = bgImageEl.height * cr; sx = (bgImageEl.width - sw) / 2 }
    else          { sh = bgImageEl.width / cr;  sy = (bgImageEl.height - sh) / 2 }
    ctx.drawImage(bgImageEl, sx, sy, sw, sh, 0, 0, W, H)
  } else {
    const g = ctx.createLinearGradient(0, 0, W, H)
    g.addColorStop(0, '#0f172a'); g.addColorStop(1, '#1e3a5f')
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
  }

  ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.fillRect(0, 0, W, H)

  // Animation
  let opacity = 1, ty = 0
  if (settings.animationType === 'fade')
    opacity = 0.1 + Math.sin(progress * Math.PI) * 0.9
  else if (settings.animationType === 'slide')
    ty = (1 - Math.min(progress * 2, 1)) * H * 0.04

  ctx.save()
  ctx.globalAlpha = opacity
  ctx.translate(0, ty)

  // Arabic
  const arabicSize = (settings.fontSize / 100) * H * 0.12
  ctx.font        = `bold ${arabicSize}px ${settings.arabicFontFamily}`
  ctx.textAlign   = 'center'
  ctx.direction   = 'rtl'
  ctx.shadowColor = settings.arabicShadowColor
  ctx.shadowBlur  = settings.shadowStrength * 2
  ctx.fillStyle   = settings.arabicColor

  const aLines  = wrapText(ctx, settings.arabicText, W * 0.82, arabicSize)
  const aTotalH = aLines.length * arabicSize * 1.45
  const startX  = (settings.arabicX / 100) * W
  const startY  = (settings.arabicY / 100) * H - (aTotalH / 2)
  aLines.forEach((l, i) => ctx.fillText(l, startX, startY + i * arabicSize * 1.45))

  // Translation
  if (settings.showTranslation && settings.translationText) {
    const tSize     = (settings.translationFontSize / 100) * H * 0.055
    ctx.font        = `${tSize}px 'Noto Naskh Arabic', sans-serif`
    ctx.direction   = 'ltr'
    ctx.shadowColor = settings.translationShadowColor
    ctx.shadowBlur  = 12
    ctx.fillStyle   = settings.translationColor
    const tLines    = wrapText(ctx, settings.translationText, W * 0.78, tSize)
    const tX        = (settings.translationX / 100) * W
    const tY        = (settings.translationY / 100) * H
    tLines.forEach((l, i) => ctx.fillText(l, tX, tY + i * tSize * 1.6))
  }

  ctx.shadowBlur = 0
  ctx.restore()

  // Surah name
  if (settings.showSurahName) {
    ctx.font      = `bold ${H * 0.022}px 'Noto Naskh Arabic', serif`
    ctx.fillStyle = 'rgba(255,255,255,0.65)'
    ctx.textAlign = 'center'
    ctx.direction = 'rtl'
    ctx.fillText(settings.surahName, W / 2, (settings.surahNameY / 100) * H)
  }
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxW: number, _lh: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let cur = ''
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w
    if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w }
    else cur = test
  }
  if (cur) lines.push(cur)
  return lines
}
