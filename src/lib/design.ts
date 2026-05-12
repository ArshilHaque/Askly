export interface FormDesign {
  bg: {
    type: 'solid' | 'gradient' | 'image'
    color: string
    gradientFrom: string
    gradientTo: string
    imageUrl: string
  }
  accent: string
  font: 'Inter' | 'Poppins' | 'Roboto' | 'Playfair Display' | 'Space Grotesk'
  buttonStyle: 'rounded' | 'pill' | 'square'
  theme: 'dark' | 'light'
}

export const DEFAULT_DESIGN: FormDesign = {
  bg: { type: 'solid', color: '#0f0f0f', gradientFrom: '#0f0f0f', gradientTo: '#1e1b4b', imageUrl: '' },
  accent: '#ffffff',
  font: 'Inter',
  buttonStyle: 'rounded',
  theme: 'dark',
}

export const PRESET_IMAGES = [
  { label: 'Aurora',    url: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1920&q=80' },
  { label: 'Forest',    url: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1920&q=80' },
  { label: 'City',      url: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=1920&q=80' },
  { label: 'Mountains', url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80' },
  { label: 'Ocean',     url: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=1920&q=80' },
  { label: 'Abstract',  url: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=1920&q=80' },
]

export const FONTS = ['Inter', 'Poppins', 'Roboto', 'Playfair Display', 'Space Grotesk'] as const

export function parseDesign(raw: unknown): FormDesign {
  if (!raw || typeof raw !== 'object' || Object.keys(raw).length === 0) {
    return { ...DEFAULT_DESIGN, bg: { ...DEFAULT_DESIGN.bg } }
  }
  const r = raw as Record<string, unknown>
  return {
    ...DEFAULT_DESIGN,
    ...r,
    bg: { ...DEFAULT_DESIGN.bg, ...((r.bg as object) ?? {}) },
  } as FormDesign
}

export function getBgStyle(design: FormDesign): string {
  switch (design.bg.type) {
    case 'gradient':
      return `linear-gradient(135deg, ${design.bg.gradientFrom}, ${design.bg.gradientTo})`
    case 'image':
      return design.bg.imageUrl
        ? `url("${design.bg.imageUrl}") center/cover no-repeat fixed`
        : design.bg.color
    default:
      return design.bg.color
  }
}

export function getButtonRadius(s: FormDesign['buttonStyle']): string {
  return { rounded: '12px', pill: '9999px', square: '4px' }[s]
}

export function getContrastColor(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.5 ? '#000000' : '#ffffff'
}

export function getThemeTokens(theme: FormDesign['theme']) {
  return theme === 'light'
    ? { text: '#0f0f0f', textMuted: '#666', surface: '#f5f5f5', border: '#e0e0e0', inputBg: '#fff' }
    : { text: '#f5f5f5', textMuted: '#888', surface: '#1a1a1a', border: '#2a2a2a', inputBg: 'transparent' }
}

export function loadGoogleFont(font: string) {
  if (typeof document === 'undefined' || font === 'Inter') return
  const id = `askly-font-${font.replace(/\s+/g, '-').toLowerCase()}`
  if (document.getElementById(id)) return
  const link = document.createElement('link')
  link.id = id
  link.rel = 'stylesheet'
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(font)}:wght@300;400;500;600;700&display=swap`
  document.head.appendChild(link)
}
