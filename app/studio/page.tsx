'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Video, Moon, Sun, Film, Search, Upload, Image, X, Mic, Play, Square } from 'lucide-react'
import Link from 'next/link'
import Accordion from '@/components/studio/Accordion'
import Toggle from '@/components/studio/Toggle'
import Slider from '@/components/studio/Slider'
import Select from '@/components/studio/Select'
import ColorPicker from '@/components/studio/ColorPicker'
import {
  DEFAULT_SETTINGS, CanvasSettings, getDimensions, drawFrame,
  PLATFORM_PRESETS, getQualityPresets, estimateFileSizeMB, estimateFrames,
  type QualityPreset,
} from '@/lib/canvasRenderer'
import {
  fetchSurahs, fetchAyahs, RECITERS, TRANSLATIONS, QURAN_FONTS,
  FALLBACK_SURAHS, type Surah,
} from '@/lib/quranApi'

// ── Built-in backgrounds ──
const BG_IMAGES = [
  { id:'1', url:'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80', thumb:'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&q=70' },
  { id:'2', url:'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1920&q=80', thumb:'https://images.unsplash.com/photo-1448375240586-882707db888b?w=300&q=70' },
  { id:'3', url:'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=1920&q=80', thumb:'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=300&q=70' },
  { id:'4', url:'https://images.unsplash.com/photo-1519817650390-64a93db51149?w=1920&q=80', thumb:'https://images.unsplash.com/photo-1519817650390-64a93db51149?w=300&q=70' },
  { id:'5', url:'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1920&q=80', thumb:'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=300&q=70' },
  { id:'6', url:'https://images.unsplash.com/photo-1682686580003-22d3d65399a8?w=1920&q=80', thumb:'https://images.unsplash.com/photo-1682686580003-22d3d65399a8?w=300&q=70' },
  { id:'7', url:'https://images.unsplash.com/photo-1542379653-b926a529191d?w=1920&q=80', thumb:'https://images.unsplash.com/photo-1542379653-b926a529191d?w=300&q=70' },
  { id:'8', url:'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1920&q=80', thumb:'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=300&q=70' },
  { id:'9', url:'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?w=1920&q=80', thumb:'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?w=300&q=70' },
]

function formatTime(s: number) {
  const m = Math.floor(s / 60), sec = s % 60
  return m > 0 ? `${m} د${sec > 0 ? ` ${sec} ث` : ''}` : `${s} ث`
}
function formatMB(mb: number) {
  return mb >= 1000 ? `${(mb / 1024).toFixed(1)} GB` : `${mb} MB`
}
function formatFrames(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n)
}

// ── Card wrapper ──
function Card({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{
      background: 'var(--card)', border: '1px solid var(--border)',
      borderRadius: '14px', padding: '14px', marginBottom: '10px', ...style,
    }}>{children}</div>
  )
}
function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <p style={{ textAlign: 'right', fontWeight: '700', color: '#2563eb', marginBottom: '10px', fontSize: '14px' }}>
      {children}
    </p>
  )
}

export default function StudioPage() {
  const canvasRef    = useRef<HTMLCanvasElement>(null)
  const bgImgRef     = useRef<HTMLImageElement | null>(null)
  const audioRef     = useRef<HTMLAudioElement | null>(null)
  const imageInputRef = useRef<HTMLInputElement>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)
  const audioInputRef = useRef<HTMLInputElement>(null)
  const audioCtxRef   = useRef<AudioContext | null>(null)
  const destRef       = useRef<MediaStreamAudioDestinationNode | null>(null)

  const initAudioCtx = () => {
    if (!audioCtxRef.current && typeof window !== 'undefined') {
      const Ctx = window.AudioContext || (window as any).webkitAudioContext
      audioCtxRef.current = new Ctx()
      destRef.current = audioCtxRef.current.createMediaStreamDestination()
    }
  }

  // ── state ──
  const [dark, setDark]               = useState(false)
  const [settings, setSettings]       = useState<CanvasSettings>(DEFAULT_SETTINGS)
  const [surahs, setSurahs]           = useState<Surah[]>(FALLBACK_SURAHS)
  const [selectedSurah, setSelectedSurah] = useState(1)
  const [fromAyah, setFromAyah]       = useState(1)
  const [toAyah, setToAyah]           = useState(7)
  const [selectedReciter, setSelectedReciter] = useState(RECITERS[0])
  const [reciterSearch, setReciterSearch]     = useState('')
  const [reciterTab, setReciterTab]           = useState<'murattal' | 'mujawwad'>('murattal')

  // Audio source: 'online' | 'upload'
  const [audioSource, setAudioSource] = useState<'online' | 'upload'>('online')
  const [uploadedAudioUrl, setUploadedAudioUrl] = useState<string | null>(null)
  const [uploadedAudioName, setUploadedAudioName] = useState<string | null>(null)
  const [uploadedAudioDuration, setUploadedAudioDuration] = useState<number>(0)

  const [selectedTranslation, setSelectedTranslation] = useState(TRANSLATIONS[0].id)
  const [selectedBg, setSelectedBg]   = useState<string | null>(BG_IMAGES[0].id)
  const [customBgType, setCustomBgType] = useState<'image' | 'video' | null>(null)
  const [selectedFont, setSelectedFont] = useState(QURAN_FONTS[0])
  const [isPlaying, setIsPlaying]     = useState(false)
  const [currentAyahIdx, setCurrentAyahIdx] = useState(0)
  const [ayahs, setAyahs]             = useState<any[]>([])
  const [loading, setLoading]         = useState(false)
  const [isExporting, setIsExporting] = useState(false)

  // Platform
  const [selectedPlatform, setSelectedPlatform] = useState(PLATFORM_PRESETS[0])
  const [selectedFormat, setSelectedFormat]     = useState(PLATFORM_PRESETS[0].formats[0])
  const [useCustomDuration, setUseCustomDuration] = useState(false)
  const [customDuration, setCustomDuration]     = useState(60)

  // Quality
  const [qualityPresets, setQualityPresets] = useState<QualityPreset[]>([])
  const [selectedQuality, setSelectedQuality] = useState<QualityPreset | null>(null)

  const durationSeconds = useCustomDuration ? customDuration : selectedFormat.seconds
  const estimatedAyahs  = Math.max(1, Math.round((durationSeconds / 60) * selectedFormat.ayahsPerMin))

  // Load surahs
  useEffect(() => { fetchSurahs().then(setSurahs) }, [])

  // Update quality presets when ratio changes
  useEffect(() => {
    const presets = getQualityPresets(settings.aspectRatio)
    setQualityPresets(presets)
    setSelectedQuality(presets[2]) // default FHD
  }, [settings.aspectRatio])

  // Load Google Font
  useEffect(() => {
    const link = document.createElement('link')
    link.rel  = 'stylesheet'
    link.href = `https://fonts.googleapis.com/css2?family=${selectedFont.googleFont}&display=swap`
    document.head.appendChild(link)
    set('arabicFontFamily', selectedFont.cssFamily)
  }, [selectedFont])

  const set = useCallback(<K extends keyof CanvasSettings>(k: K, v: CanvasSettings[K]) =>
    setSettings(p => ({ ...p, [k]: v })), [])

  // Load default BG on mount
  useEffect(() => { loadBgImage(BG_IMAGES[0].url) }, [])

  function loadBgImage(url: string) {
    const img = new window.Image()
    img.crossOrigin = 'anonymous'
    img.src = url
    img.onload = () => { bgImgRef.current = img }
  }

  useEffect(() => {
    if (!selectedBg) return
    const bg = BG_IMAGES.find(b => b.id === selectedBg)
    if (bg) loadBgImage(bg.url)
  }, [selectedBg])

  // Handle image upload
  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setCustomBgType('image')
    setSelectedBg(null)
    loadBgImage(URL.createObjectURL(file))
  }

  // Handle video BG upload
  function handleVideoBgUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setCustomBgType('video')
    setSelectedBg(null)
    const url = URL.createObjectURL(file)
    const vid = document.createElement('video')
    vid.src = url; vid.loop = true; vid.muted = true
    vid.play()
    const grab = () => {
      if (vid.readyState < 2) { setTimeout(grab, 200); return }
      const tc = document.createElement('canvas')
      tc.width = vid.videoWidth || 1920; tc.height = vid.videoHeight || 1080
      const tCtx = tc.getContext('2d')!
      tCtx.drawImage(vid, 0, 0)
      const img = new window.Image()
      img.src = tc.toDataURL()
      img.onload = () => { bgImgRef.current = img }
    }
    grab()
  }

  // Handle personal audio upload
  function handleAudioUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const url  = URL.createObjectURL(file)
    const name = file.name
    // Get duration
    const tmp  = new Audio(url)
    tmp.onloadedmetadata = () => {
      setUploadedAudioDuration(Math.round(tmp.duration))
      setUseCustomDuration(true)
      setCustomDuration(Math.round(tmp.duration))
    }
    setUploadedAudioUrl(url)
    setUploadedAudioName(name)
    setAudioSource('upload')
  }

  // Render canvas loop
  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ayah = ayahs[currentAyahIdx]
    const s = { ...settings }
    if (ayah) { s.arabicText = ayah.text; s.translationText = ayah.translation || '' }
    drawFrame(canvas, s, bgImgRef.current)
  }, [settings, ayahs, currentAyahIdx])

  useEffect(() => {
    const id = setInterval(renderCanvas, 120)
    return () => clearInterval(id)
  }, [renderCanvas])

  // Load ayahs
  const loadAyahs = useCallback(async () => {
    setLoading(true)
    const data = await fetchAyahs(selectedSurah, fromAyah, toAyah, selectedReciter.identifier, selectedTranslation)
    setAyahs(data); setCurrentAyahIdx(0); setLoading(false)
  }, [selectedSurah, fromAyah, toAyah, selectedReciter, selectedTranslation])

  // Play audio
  const playAudio = useCallback((startIndex?: number) => {
    initAudioCtx()
    if (audioCtxRef.current?.state === 'suspended') {
      audioCtxRef.current.resume()
    }
    const startIdx = typeof startIndex === 'number' ? startIndex : currentAyahIdx
    if (startIdx !== currentAyahIdx) setCurrentAyahIdx(startIdx)

    if (audioSource === 'upload' && uploadedAudioUrl) {
      audioRef.current?.pause()
      const audio = new Audio(uploadedAudioUrl)
      audio.crossOrigin = 'anonymous'
      audioRef.current = audio
      if (audioCtxRef.current && destRef.current) {
        try {
          const source = audioCtxRef.current.createMediaElementSource(audio)
          source.connect(audioCtxRef.current.destination)
          source.connect(destRef.current)
        } catch (e) {
          console.warn('Audio routing error', e)
        }
      }
      setIsPlaying(true)
      audio.play().catch(e => { console.error(e); setIsPlaying(false) })
      audio.onended = () => setIsPlaying(false)
      return
    }

    // Online reciter
    let list = ayahs
    if (!list.length) {
      // If list is empty, we must fetch before playing. 
      // This will break the synchronous user gesture, but user can click play again.
      setLoading(true)
      fetchAyahs(selectedSurah, fromAyah, toAyah, selectedReciter.identifier, selectedTranslation).then(res => {
        setAyahs(res)
        setLoading(false)
        // Auto play might fail here if no recent interaction, but list should usually be loaded anyway.
        playAyahAt(startIdx, res)
      })
      return
    }

    const playAyahAt = (index: number, ayahsList: typeof ayahs) => {
      if (index >= ayahsList.length) { setIsPlaying(false); return }
      setCurrentAyahIdx(index)
      const ayah = ayahsList[index]
      if (!ayah?.audio) { playAyahAt(index + 1, ayahsList); return }
      
      audioRef.current?.pause()
      const audio = new Audio(ayah.audio)
      audio.crossOrigin = 'anonymous'
      audioRef.current = audio
      
      if (audioCtxRef.current && destRef.current) {
        try {
          const source = audioCtxRef.current.createMediaElementSource(audio)
          source.connect(audioCtxRef.current.destination)
          source.connect(destRef.current)
        } catch (e) {
          console.warn('Audio routing error', e)
        }
      }
      
      setIsPlaying(true)
      audio.play().catch(e => { console.error('Play err:', e); setIsPlaying(false) })
      audio.onended = () => playAyahAt(index + 1, ayahsList)
    }

    playAyahAt(startIdx, list)
  }, [audioSource, uploadedAudioUrl, ayahs, currentAyahIdx, selectedSurah, fromAyah, toAyah, selectedReciter, selectedTranslation])

  const stopAudio = () => { audioRef.current?.pause(); setIsPlaying(false) }

  // Export Video
  const exportVideo = () => {
    if (isExporting) return
    if (!ayahs.length) {
      alert("المرجو تحميل الآيات أولاً قبل التصدير")
      return
    }

    setIsExporting(true)
    
    stopAudio()
    setCurrentAyahIdx(0)

    const canvas = canvasRef.current
    if (!canvas) { setIsExporting(false); return }

    try {
      const fps = selectedQuality?.fps || 30
      const stream = canvas.captureStream(fps)
      initAudioCtx()
      if (destRef.current) {
         destRef.current.stream.getAudioTracks().forEach(t => stream.addTrack(t))
      }

      const mimeTypes = ['video/webm;codecs=vp9', 'video/webm', 'video/mp4']
      let selectedMimeType = mimeTypes[0]
      for (const t of mimeTypes) {
        if (typeof (window as any).MediaRecorder !== 'undefined' && (window as any).MediaRecorder.isTypeSupported(t)) {
          selectedMimeType = t; break;
        }
      }

      const mediaRecorder = new (window as any).MediaRecorder(stream, { mimeType: selectedMimeType })
      const chunks: Blob[] = []
      mediaRecorder.ondataavailable = (e: any) => { if (e.data.size > 0) chunks.push(e.data) }
      
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: selectedMimeType })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        const ext = selectedMimeType.includes('mp4') ? 'mp4' : 'webm'
        link.download = `tarteel-${selectedPlatform.name}-${selectedQuality?.label || ''}.${ext}`
        link.href = url
        link.click()
        URL.revokeObjectURL(url)
        setIsExporting(false)
        stopAudio()
      }

      mediaRecorder.start(100)
      playAudio(0)

      setTimeout(() => {
        if (mediaRecorder.state === 'recording') mediaRecorder.stop()
      }, durationSeconds * 1000)

    } catch (e) {
      console.error(e)
      setIsExporting(false)
      stopAudio()
    }
  }

  function applyPlatform(p: typeof PLATFORM_PRESETS[0]) {
    setSelectedPlatform(p); setSelectedFormat(p.formats[0])
    set('aspectRatio', p.ratio)
  }

  const currentSurah = surahs.find(s => s.number === selectedSurah)
  const surahOptions = surahs.map(s => ({ value: String(s.number), label: `${s.number}. ${s.name}` }))
  const searchedReciters = RECITERS
    .filter(r => r.type === reciterTab)
    .filter(r => r.nameAr.includes(reciterSearch))
  const dims = getDimensions(settings.aspectRatio)
  const fileSizeMB   = selectedQuality ? estimateFileSizeMB(selectedQuality, durationSeconds) : 0
  const totalFrames  = selectedQuality ? estimateFrames(selectedQuality, durationSeconds) : 0

  return (
    <div className={dark ? 'dark' : ''}>
      <div style={{ background: 'var(--bg)', minHeight: '100vh', color: 'var(--text)', fontFamily: "'Noto Naskh Arabic', serif" }}>

        {/* Hidden inputs */}
        <input ref={imageInputRef} type="file" accept="image/*"        style={{ display: 'none' }} onChange={handleImageUpload}   />
        <input ref={videoInputRef} type="file" accept="video/*"        style={{ display: 'none' }} onChange={handleVideoBgUpload} />
        <input ref={audioInputRef} type="file" accept="audio/*,video/*" style={{ display: 'none' }} onChange={handleAudioUpload}   />

        {/* ── CANVAS PREVIEW ── */}
        <div style={{ background: '#0a0a0a', padding: '12px 12px 0' }}>
          <div style={{ margin: '0 auto', maxWidth: settings.aspectRatio === '9:16' ? '190px' : '100%' }}>
            <canvas
              ref={canvasRef}
              width={dims.width} height={dims.height}
              style={{ width: '100%', borderRadius: '14px', display: 'block', maxHeight: '240px', objectFit: 'contain' }}
            />
          </div>
          <p style={{ textAlign: 'center', color: '#6b7280', fontSize: '11px', padding: '7px 0 10px' }}>
            {selectedPlatform.name} • {selectedQuality?.width}×{selectedQuality?.height} • {selectedQuality?.fps} fps • {formatTime(durationSeconds)} • {formatMB(fileSizeMB)}
          </p>
        </div>

        {/* ── NAVBAR ── */}
        <nav style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '10px 16px', background: 'var(--bg)',
          borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 40,
        }}>
          <div style={{ display: 'flex', gap: '8px' }}>
            <Link href="/" style={{
              padding: '7px 14px', borderRadius: '10px', background: 'var(--card)',
              border: '1px solid var(--border)', color: 'var(--text)',
              textDecoration: 'none', fontSize: '13px', fontWeight: '600',
            }}>دخول</Link>
            <button onClick={() => setDark(!dark)} style={{
              padding: '7px 10px', borderRadius: '10px', background: 'var(--card)',
              border: '1px solid var(--border)', cursor: 'pointer', color: 'var(--text)',
            }}>{dark ? <Sun size={15} /> : <Moon size={15} />}</button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ background: '#2563eb', borderRadius: '8px', width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Video size={15} color="white" />
            </div>
            <span style={{ fontWeight: '700', fontSize: '15px' }}>استديو ترتيل</span>
          </div>
        </nav>

        {/* ── SETTINGS ── */}
        <div style={{ padding: '0 16px' }}>

          {/* 1. Platform */}
          <Accordion title="المنصة والتنسيق" number={1} defaultOpen>
            <SectionTitle>📱 اختار المنصة</SectionTitle>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '8px', marginBottom: '16px' }}>
              {PLATFORM_PRESETS.map(p => (
                <button key={p.id} onClick={() => applyPlatform(p)} style={{
                  padding: '10px 6px', borderRadius: '12px', cursor: 'pointer', fontFamily: 'inherit',
                  border: selectedPlatform.id === p.id ? `2px solid ${p.color}` : '1px solid var(--border)',
                  background: selectedPlatform.id === p.id ? p.color + '18' : 'var(--card)',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
                }}>
                  <span style={{ fontSize: '20px', fontWeight: '900', color: p.color }}>{p.icon}</span>
                  <span style={{ fontSize: '11px', fontWeight: '700', color: selectedPlatform.id === p.id ? p.color : 'var(--text)' }}>{p.name}</span>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{p.ratio}</span>
                </button>
              ))}
            </div>

            <SectionTitle>⏱ مدة الفيديو</SectionTitle>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
              {selectedPlatform.formats.map(f => (
                <button key={f.label} onClick={() => { setSelectedFormat(f); setUseCustomDuration(false) }} style={{
                  padding: '8px 14px', borderRadius: '20px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: '600', fontSize: '13px',
                  border: !useCustomDuration && selectedFormat.label === f.label ? '2px solid #2563eb' : '1px solid var(--border)',
                  background: !useCustomDuration && selectedFormat.label === f.label ? '#eff6ff' : 'var(--card)',
                  color: !useCustomDuration && selectedFormat.label === f.label ? '#1d4ed8' : 'var(--text)',
                }}>{f.label}</button>
              ))}
              <button onClick={() => setUseCustomDuration(true)} style={{
                padding: '8px 14px', borderRadius: '20px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: '600', fontSize: '13px',
                border: useCustomDuration ? '2px solid #7c3aed' : '1px solid var(--border)',
                background: useCustomDuration ? '#f5f3ff' : 'var(--card)',
                color: useCustomDuration ? '#7c3aed' : 'var(--text)',
              }}>مخصص ✏</button>
            </div>
            {useCustomDuration && (
              <Slider label="مدة مخصصة" value={customDuration} min={10} max={600} onChange={setCustomDuration} unit=" ث" />
            )}

            {/* Summary */}
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '12px', padding: '12px 14px', textAlign: 'right' }}>
              <p style={{ color: '#166534', fontSize: '13px', fontWeight: '700', marginBottom: '6px' }}>📊 ملخص</p>
              <p style={{ color: '#166534', fontSize: '12px', lineHeight: '2' }}>
                المدة: {formatTime(durationSeconds)} &nbsp;|&nbsp; الآيات المقدّرة: ~{estimatedAyahs}
              </p>
            </div>
          </Accordion>

          {/* 2. Quality */}
          <Accordion title="جودة الفيديو" number={2} defaultOpen>
            <SectionTitle>🎬 اختار الجودة</SectionTitle>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '14px' }}>
              {qualityPresets.map(q => {
                const mb     = estimateFileSizeMB(q, durationSeconds)
                const frames = estimateFrames(q, durationSeconds)
                const active = selectedQuality?.id === q.id
                return (
                  <button key={q.id} onClick={() => setSelectedQuality(q)} style={{
                    padding: '14px', borderRadius: '14px', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'right',
                    border: active ? `2px solid ${q.badgeColor}` : '1px solid var(--border)',
                    background: active ? q.badgeColor + '12' : 'var(--card)',
                  }}>
                    {/* Top row */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{
                        fontSize: '11px', fontWeight: '800', padding: '3px 10px', borderRadius: '8px',
                        background: active ? q.badgeColor : '#e5e7eb',
                        color: active ? 'white' : '#374151',
                      }}>{q.badge}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: '800', fontSize: '16px', color: active ? q.badgeColor : 'var(--text)' }}>
                          {q.label} — {q.labelAr}
                        </span>
                        {active && <span style={{ fontSize: '14px' }}>✅</span>}
                      </div>
                    </div>

                    {/* Stats grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '6px 12px', marginBottom: '8px' }}>
                      {[
                        { icon: '📐', label: 'الدقة',       val: `${q.width} × ${q.height}` },
                        { icon: '🎞',  label: 'FPS',         val: `${q.fps} فريم/ث` },
                        { icon: '📦',  label: 'الحجم المتوقع',val: formatMB(mb) },
                        { icon: '🖼',  label: 'عدد الفريمات', val: `${formatFrames(frames)} فريم` },
                        { icon: '📡',  label: 'Bitrate',     val: `${q.bitrateMbps} Mbps` },
                        { icon: '🔊',  label: 'جودة الصوت',  val: `${q.audioBitrate} kbps` },
                      ].map(item => (
                        <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '12px', color: active ? q.badgeColor : '#2563eb', fontWeight: '700' }}>
                            {item.val}
                          </span>
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                            {item.icon} {item.label}
                          </span>
                        </div>
                      ))}
                    </div>

                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'right' }}>
                      {q.description}
                    </p>
                  </button>
                )
              })}
            </div>

            {/* Selected quality summary */}
            {selectedQuality && (
              <div style={{ background: '#eff6ff', border: `1px solid ${selectedQuality.badgeColor}40`, borderRadius: '12px', padding: '12px 14px' }}>
                <p style={{ textAlign: 'right', fontWeight: '700', color: selectedQuality.badgeColor, marginBottom: '6px', fontSize: '13px' }}>
                  ✅ الجودة المختارة: {selectedQuality.label} ({selectedQuality.labelAr})
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '8px', textAlign: 'center' }}>
                  {[
                    { label: 'الحجم', val: formatMB(fileSizeMB) },
                    { label: 'الفريمات', val: formatFrames(totalFrames) },
                    { label: 'FPS', val: String(selectedQuality.fps) },
                  ].map(item => (
                    <div key={item.label} style={{ background: 'white', borderRadius: '8px', padding: '8px 4px' }}>
                      <p style={{ fontWeight: '800', fontSize: '15px', color: selectedQuality.badgeColor }}>{item.val}</p>
                      <p style={{ fontSize: '11px', color: '#6b7280' }}>{item.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Accordion>

          {/* 3. Batch */}
          <Accordion title="إعدادات النطاق (BATCH)" number={3}>
            <Select options={surahOptions} value={String(selectedSurah)} onChange={v => {
              setSelectedSurah(Number(v)); setFromAyah(1)
              setToAyah(surahs.find(x => x.number === Number(v))?.numberOfAyahs || 7)
            }} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
              {[
                { label: 'من آية', val: fromAyah, setVal: setFromAyah, min: 1, max: toAyah },
                { label: 'إلى آية', val: toAyah, setVal: setToAyah, min: fromAyah, max: currentSurah?.numberOfAyahs || 286 },
              ].map(f => (
                <div key={f.label}>
                  <p style={{ textAlign: 'right', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>{f.label}</p>
                  <input type="number" value={f.val} min={f.min} max={f.max}
                    onChange={e => f.setVal(Math.max(f.min, Math.min(f.max, Number(e.target.value))))}
                    style={{
                      width: '100%', padding: '12px', textAlign: 'center', background: 'var(--card)',
                      border: '1px solid var(--border)', borderRadius: '12px', color: 'var(--text)',
                      fontFamily: 'inherit', fontSize: '20px', fontWeight: '700',
                    }} />
                </div>
              ))}
            </div>
            <button onClick={loadAyahs} disabled={loading} style={{
              width: '100%', padding: '12px', background: loading ? '#bfdbfe' : '#dbeafe', color: '#1d4ed8',
              border: 'none', borderRadius: '12px', fontWeight: '700', cursor: loading ? 'default' : 'pointer',
              fontFamily: 'inherit', fontSize: '14px',
            }}>{loading ? '⏳ جاري التحميل...' : '⬇ تحميل الآيات'}</button>

            {ayahs.length > 0 && (
              <div style={{ marginTop: '12px' }}>
                <p style={{ textAlign: 'right', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                  الآية {fromAyah + currentAyahIdx} — {currentSurah?.name}
                </p>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
                  {ayahs.map((_, i) => (
                    <button key={i} onClick={() => setCurrentAyahIdx(i)} style={{
                      width: '34px', height: '34px', borderRadius: '8px',
                      border: i === currentAyahIdx ? '2px solid #2563eb' : '1px solid var(--border)',
                      background: i === currentAyahIdx ? '#2563eb' : 'var(--card)',
                      color: i === currentAyahIdx ? 'white' : 'var(--text)',
                      cursor: 'pointer', fontSize: '12px', fontWeight: '700',
                    } as any}>{fromAyah + i}</button>
                  ))}
                </div>
                
                {/* Live Ayah Text Preview */}
                {ayahs[currentAyahIdx] && (
                  <div style={{
                    padding: '16px', background: 'var(--card)', borderRadius: '12px',
                    border: '1px solid var(--border)', marginTop: '8px'
                  }}>
                    <p style={{
                      fontFamily: "'Amiri', serif", fontSize: '24px', textAlign: 'center',
                      color: 'var(--text)', direction: 'rtl', lineHeight: '1.8'
                    }}>
                      {ayahs[currentAyahIdx].text}
                    </p>
                    {settings.showTranslation && ayahs[currentAyahIdx].translation && (
                      <p style={{
                        marginTop: '12px', fontSize: '14px', textAlign: 'center',
                        color: 'var(--text-muted)', direction: 'ltr',
                        fontFamily: "'Noto Naskh Arabic', sans-serif"
                      }}>
                        {ayahs[currentAyahIdx].translation}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </Accordion>

          {/* 4. Audio */}
          <Accordion title="الصوت والمزامنة (THE SOUL)" number={4}>
            {/* Source toggle */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '14px' }}>
              <button onClick={() => setAudioSource('online')} style={{
                padding: '12px 8px', borderRadius: '12px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: '700', fontSize: '13px',
                border: audioSource === 'online' ? '2px solid #2563eb' : '1px solid var(--border)',
                background: audioSource === 'online' ? '#eff6ff' : 'var(--card)',
                color: audioSource === 'online' ? '#1d4ed8' : 'var(--text)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
              }}>
                <Search size={14} /> قارئ أونلاين
              </button>
              <button onClick={() => audioInputRef.current?.click()} style={{
                padding: '12px 8px', borderRadius: '12px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: '700', fontSize: '13px',
                border: audioSource === 'upload' ? '2px solid #7c3aed' : '1px solid var(--border)',
                background: audioSource === 'upload' ? '#f5f3ff' : 'var(--card)',
                color: audioSource === 'upload' ? '#7c3aed' : 'var(--text)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
              }}>
                <Mic size={14} /> ارفع صوتك
              </button>
            </div>

            {/* Uploaded audio info */}
            {audioSource === 'upload' && uploadedAudioUrl && (
              <Card style={{ marginBottom: '12px', background: '#f5f3ff', border: '1px solid #c4b5fd' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <button onClick={() => { setUploadedAudioUrl(null); setUploadedAudioName(null); setAudioSource('online') }}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#7c3aed', padding: 0 }}>
                    <X size={16} />
                  </button>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontWeight: '700', fontSize: '13px', color: '#7c3aed', marginBottom: '4px' }}>✅ تم رفع الصوت</p>
                    <p style={{ fontSize: '12px', color: '#6b7280', marginBottom: '2px' }}>{uploadedAudioName}</p>
                    {uploadedAudioDuration > 0 && (
                      <p style={{ fontSize: '12px', color: '#7c3aed', fontWeight: '600' }}>
                        المدة: {formatTime(uploadedAudioDuration)}
                      </p>
                    )}
                  </div>
                </div>
                {/* Mini waveform visual */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '2px', marginTop: '10px', height: '30px', justifyContent: 'center' }}>
                  {Array.from({ length: 30 }).map((_, i) => (
                    <div key={i} style={{
                      width: '3px', borderRadius: '2px', background: '#7c3aed',
                      height: `${20 + Math.sin(i * 0.8) * 15}px`, opacity: 0.6 + Math.sin(i) * 0.4,
                    }} />
                  ))}
                </div>
              </Card>
            )}

            {/* Show reciter list only if online */}
            {audioSource === 'online' && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
                  {(['murattal', 'mujawwad'] as const).map(tab => (
                    <button key={tab} onClick={() => setReciterTab(tab)} style={{
                      padding: '10px', borderRadius: '10px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: '700', fontSize: '13px',
                      border: reciterTab === tab ? '2px solid #2563eb' : '1px solid var(--border)',
                      background: reciterTab === tab ? '#eff6ff' : 'var(--card)',
                      color: reciterTab === tab ? '#1d4ed8' : 'var(--text)',
                    }}>{tab === 'murattal' ? '🎙 مرتل' : '🎵 مجود'}</button>
                  ))}
                </div>

                <div style={{ position: 'relative', marginBottom: '10px' }}>
                  <input type="text" placeholder="بحث عن قارئ..." value={reciterSearch}
                    onChange={e => setReciterSearch(e.target.value)}
                    style={{
                      width: '100%', padding: '10px 40px 10px 14px', background: 'var(--card)',
                      border: '1px solid var(--border)', borderRadius: '12px', color: 'var(--text)',
                      fontFamily: 'inherit', fontSize: '14px', direction: 'rtl',
                    }} />
                  <Search size={15} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '260px', overflowY: 'auto', marginBottom: '12px' }}>
                  {searchedReciters.map(r => (
                    <button key={r.id} onClick={() => setSelectedReciter(r)} style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '11px 14px', borderRadius: '12px', cursor: 'pointer', fontFamily: 'inherit',
                      border: r.id === selectedReciter.id ? '2px solid #2563eb' : '1px solid var(--border)',
                      background: r.id === selectedReciter.id ? '#eff6ff' : 'var(--card)',
                    }}>
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        <span style={{ fontSize: '14px' }}>{r.country}</span>
                        <span style={{
                          fontSize: '10px', padding: '2px 8px', borderRadius: '6px', fontWeight: '700',
                          background: r.id === selectedReciter.id ? '#bfdbfe' : '#f3f4f6',
                          color: r.id === selectedReciter.id ? '#1e40af' : '#374151',
                        }}>{r.type === 'murattal' ? 'مرتل' : 'مجود'}</span>
                      </div>
                      <span style={{ fontWeight: '600', fontSize: '14px', color: r.id === selectedReciter.id ? '#1d4ed8' : 'var(--text)' }}>
                        {r.nameAr}
                      </span>
                    </button>
                  ))}
                </div>
                <Toggle checked={settings.reverb} onChange={v => set('reverb', v)} label="صدى المسجد (Reverb)" />
              </>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '10px' }}>
              <button onClick={stopAudio} style={{
                padding: '12px', borderRadius: '12px', border: '1px solid var(--border)',
                background: 'var(--card)', color: 'var(--text)', fontWeight: '600',
                cursor: 'pointer', fontFamily: 'inherit', fontSize: '14px',
              }}>⏹ إيقاف</button>
              <button onClick={() => isPlaying ? stopAudio() : playAudio()} style={{
                padding: '12px', borderRadius: '12px', border: 'none',
                background: isPlaying ? '#ef4444' : '#22c55e', color: 'white',
                fontWeight: '700', cursor: 'pointer', fontFamily: 'inherit', fontSize: '14px',
              }}>{isPlaying ? '⏸ إيقاف' : '▶ تشغيل'}</button>
            </div>
          </Accordion>

          {/* 5. Background */}
          <Accordion title="الوسائط الخلفية" number={5}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '14px' }}>
              <button onClick={() => videoInputRef.current?.click()} style={{
                padding: '12px', borderRadius: '12px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: '600', fontSize: '13px',
                border: customBgType === 'video' ? '2px solid #2563eb' : '1px dashed var(--border)',
                background: customBgType === 'video' ? '#eff6ff' : 'var(--card)',
                color: customBgType === 'video' ? '#1d4ed8' : 'var(--text)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
              }}><Film size={14} />{customBgType === 'video' ? '✅ فيديو مرفوع' : 'رفع فيديو'}</button>
              <button onClick={() => imageInputRef.current?.click()} style={{
                padding: '12px', borderRadius: '12px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: '600', fontSize: '13px',
                border: customBgType === 'image' ? '2px solid #2563eb' : '1px dashed var(--border)',
                background: customBgType === 'image' ? '#eff6ff' : 'var(--card)',
                color: customBgType === 'image' ? '#1d4ed8' : 'var(--text)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
              }}><Image size={14} />{customBgType === 'image' ? '✅ صورة مرفوعة' : 'رفع صورة'}</button>
            </div>
            {customBgType && (
              <button onClick={() => { setCustomBgType(null); setSelectedBg(BG_IMAGES[0].id) }} style={{
                width: '100%', padding: '8px', borderRadius: '10px', marginBottom: '12px',
                border: '1px solid #fca5a5', background: '#fef2f2', color: '#dc2626',
                cursor: 'pointer', fontFamily: 'inherit', fontSize: '13px', fontWeight: '600',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
              }}><X size={13} /> إزالة الوسيط المرفوع</button>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span style={{ fontSize: '11px', background: '#e5e7eb', padding: '2px 8px', borderRadius: '6px', color: '#374151' }}>4K</span>
              <span style={{ color: '#2563eb', fontWeight: '700', fontSize: '14px' }}>مكتبة الخلفيات</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '8px' }}>
              {BG_IMAGES.map(bg => (
                <button key={bg.id} onClick={() => { setSelectedBg(bg.id); setCustomBgType(null) }} style={{
                  borderRadius: '10px', overflow: 'hidden', padding: 0, background: 'none', cursor: 'pointer', aspectRatio: '16/9',
                  border: selectedBg === bg.id && !customBgType ? '3px solid #2563eb' : '2px solid transparent',
                }}>
                  <img src={bg.thumb} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                </button>
              ))}
            </div>
          </Accordion>

          {/* 6. Design */}
          <Accordion title="النص القرآني والجماليات (THE DESIGN)" number={6}>
            <Card>
              <SectionTitle>🔤 الخط القرآني</SectionTitle>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '260px', overflowY: 'auto' }}>
                {QURAN_FONTS.map(font => (
                  <button key={font.id} onClick={() => setSelectedFont(font)} style={{
                    padding: '10px 12px', borderRadius: '10px', textAlign: 'right', cursor: 'pointer', fontFamily: 'inherit',
                    border: selectedFont.id === font.id ? '2px solid #2563eb' : '1px solid var(--border)',
                    background: selectedFont.id === font.id ? '#eff6ff' : 'transparent',
                    display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px',
                  }}>
                    <span style={{ fontSize: '11px', color: selectedFont.id === font.id ? '#1d4ed8' : 'var(--text-muted)', fontWeight: '700' }}>{font.nameAr}</span>
                    <span style={{ fontFamily: font.cssFamily, fontSize: '17px', color: 'var(--text)', direction: 'rtl', lineHeight: 1.5 }}>
                      بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
                    </span>
                  </button>
                ))}
              </div>
            </Card>
            <Card>
              <SectionTitle>📏 حجم وموقع الكتابة</SectionTitle>
              <Slider label="حجم النص العربي"       value={settings.fontSize}            min={20} max={250} onChange={v => set('fontSize', v)} />
              <Slider label="موقع النص العربي (X)"  value={settings.arabicX}             min={5} max={95} onChange={v => set('arabicX', v)} unit="%" />
              <Slider label="موقع النص العربي (Y)"  value={settings.arabicY}             min={5} max={95} onChange={v => set('arabicY', v)} unit="%" />
              <Slider label="حجم الترجمة"            value={settings.translationFontSize} min={10} max={200} onChange={v => set('translationFontSize', v)} />
              <Slider label="موقع الترجمة (X)"      value={settings.translationX}        min={5} max={95} onChange={v => set('translationX', v)} unit="%" />
              <Slider label="موقع الترجمة (Y)"      value={settings.translationY}        min={5} max={95} onChange={v => set('translationY', v)} unit="%" />
            </Card>
            <Toggle checked={settings.showTranslation} onChange={v => set('showTranslation', v)} label="إظهار الترجمة" />
            {settings.showTranslation && (
              <Select label="لغة الترجمة" value={selectedTranslation}
                options={TRANSLATIONS.map(t => ({ value: t.id, label: t.name }))}
                onChange={setSelectedTranslation} />
            )}
            <Card>
              <SectionTitle>🎨 ألوان النص القرآني</SectionTitle>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <ColorPicker label="لون الظل" value={settings.arabicShadowColor} onChange={v => set('arabicShadowColor', v)} />
                <ColorPicker label="لون النص" value={settings.arabicColor}       onChange={v => set('arabicColor', v)} />
              </div>
              <Slider label="قوة الظل" value={settings.shadowStrength} onChange={v => set('shadowStrength', v)} />
            </Card>
            <Card>
              <SectionTitle>🎨 ألوان الترجمة</SectionTitle>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <ColorPicker label="لون ظل الترجمة" value={settings.translationShadowColor} onChange={v => set('translationShadowColor', v)} />
                <ColorPicker label="لون الترجمة"     value={settings.translationColor}       onChange={v => set('translationColor', v)} />
              </div>
            </Card>
            <Card>
              <SectionTitle>✨ إعدادات الحركة</SectionTitle>
              <Select value={settings.animationType}
                options={[
                  { value: 'fade',  label: 'تلاشي (Fade)'    },
                  { value: 'slide', label: 'انزلاق (Slide)'  },
                  { value: 'zoom',  label: 'تكبير (Zoom)'    },
                  { value: 'none',  label: 'بدون حركة'        },
                ]}
                onChange={v => set('animationType', v as any)} />
              <Slider label="قوة الحركة" value={settings.animationIntensity} onChange={v => set('animationIntensity', v)} unit="%" />
            </Card>
          </Accordion>

          {/* 7. Add-ons */}
          <Accordion title="العناصر الإضافية (ADD-ONS)" number={7}>
            <Card>
              <Toggle checked={settings.showSurahName} onChange={v => set('showSurahName', v)} label="إظهار اسم السورة" />
              {settings.showSurahName && <Slider label="موقع اسم السورة (Y)" value={settings.surahNameY} onChange={v => set('surahNameY', v)} unit="%" />}
            </Card>
            <Card>
              <Toggle checked={false} onChange={() => {}} label="موجة صوتية (Waveform)" pro />
              <Slider label="موقع الموجة (Y)" value={settings.waveformY} onChange={v => set('waveformY', v)} unit="%" />
              <ColorPicker label="لون الموجة" value={settings.waveformColor} onChange={v => set('waveformColor', v)} />
            </Card>
            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <label className="toggle"><input type="checkbox" /><span className="toggle-slider" /></label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '9px', background: 'linear-gradient(135deg,#f97316,#ef4444)', color: 'white', padding: '2px 8px', borderRadius: '6px', fontWeight: '700' }}>PRO</span>
                  <span style={{ fontWeight: '700', fontSize: '14px' }}>علامة مائية (Logo)</span>
                </div>
              </div>
              <button style={{
                width: '100%', padding: '11px', borderRadius: '12px',
                border: '1px dashed var(--border)', background: 'transparent',
                color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'inherit', fontSize: '13px',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              }}><Upload size={13} /> رفع الشعار (PNG)</button>
            </Card>
          </Accordion>
        </div>

        {/* ── EXPORT BUTTON ── */}
        <div style={{ padding: '16px', position: 'sticky', bottom: 0, background: 'var(--bg)', borderTop: '1px solid var(--border)' }}>
          {selectedQuality && (
            <p style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>
              {selectedQuality.badge} • {selectedQuality.width}×{selectedQuality.height} • {selectedQuality.fps}fps • ~{formatMB(fileSizeMB)}
            </p>
          )}
          <button onClick={exportVideo} disabled={isExporting} style={{
            width: '100%', padding: '16px',
            background: isExporting ? '#93c5fd' : '#2563eb', color: 'white',
            border: 'none', borderRadius: '16px', fontWeight: '700', fontSize: '16px',
            cursor: isExporting ? 'default' : 'pointer', fontFamily: 'inherit',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
          }}>
            <Film size={20} />
            {isExporting ? 'جاري التصدير...' : `تصدير لـ ${selectedPlatform.name} (${selectedQuality?.label})`}
          </button>
        </div>

      </div>
    </div>
  )
}
