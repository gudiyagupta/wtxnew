/** @type {import('tailwindcss').Config} */
module.exports = {
  // Only scan get-to-know-us files — no other pages/components are affected
  content: [
    './apps/buyer/components/get-to-know-us/**/*.{ts,tsx}',
    './apps/buyer/app/(static)/get-to-know-us/**/*.{ts,tsx}',
  ],
  corePlugins: {
    // Disable Tailwind's CSS reset so it never overrides Bootstrap or other global styles
    preflight: false,
  },
  theme: {
    extend: {
      screens: {
        xs: '375px',
      },
      colors: {
        // primary, accent-green, accent-violet use hex so opacity modifiers work in Tailwind v3
        // (e.g. from-primary/30, text-accent-green/90). Other colors use oklch for accuracy.
        background: 'oklch(1 0 0)',
        foreground: 'oklch(0.165 0.018 256)',
        primary: {
          DEFAULT: '#034189',
          foreground: '#ffffff',
          deep: '#01255C',
        },
        secondary: {
          DEFAULT: 'oklch(0.965 0.005 256)',
          foreground: 'oklch(0.165 0.018 256)',
        },
        muted: {
          DEFAULT: 'oklch(0.965 0.005 256)',
          foreground: 'oklch(0.45 0.02 256)',
        },
        accent: {
          DEFAULT: 'oklch(0.965 0.005 256)',
          foreground: '#034189',
          green: '#00C461',
          violet: '#643AFF',
          orange: 'oklch(0.72 0.18 40)',
          coral: 'oklch(0.68 0.22 22)',
        },
        destructive: {
          DEFAULT: 'oklch(0.577 0.245 27.325)',
          foreground: 'oklch(0.984 0.003 247.858)',
        },
        border: 'oklch(0.91 0.01 256)',
        input: 'oklch(0.91 0.01 256)',
        ring: '#034189',
        ink: 'oklch(0.165 0.018 256)',
        surface: 'oklch(0.965 0.005 256)',
      },
    },
  },
  plugins: [],
};
