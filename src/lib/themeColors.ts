import tailwindConfig from '../../tailwind.config.js'

export const THEME_COLORS = tailwindConfig.theme?.extend?.colors as {
  brand: { primary: string }
  neutral: { border: string }
}
