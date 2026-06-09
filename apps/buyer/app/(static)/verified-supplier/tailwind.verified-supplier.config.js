/** @type {import('tailwindcss').Config} */
module.exports = {
  // Only scan verified-suppliers-page component files — no other pages are affected
  content: [
    './apps/buyer/components/verified-suppliers-page/**/*.{ts,tsx}',
    './apps/buyer/app/(static)/verified-supplier/**/*.{ts,tsx}',
  ],
  corePlugins: {
    // Disable Tailwind's CSS reset so it never overrides Bootstrap or other global styles
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        background: 'oklch(1 0 0)',
        foreground: 'oklch(0.165 0.018 256)',
        card: {
          DEFAULT: '#ffffff',
          foreground: 'oklch(0.165 0.018 256)',
        },
        primary: {
          DEFAULT: '#034189',
          foreground: '#ffffff',
        },
        secondary: {
          DEFAULT: 'oklch(0.965 0.005 256)',
          foreground: 'oklch(0.165 0.018 256)',
        },
        muted: {
          DEFAULT: 'oklch(0.965 0.005 256)',
          foreground: 'oklch(0.45 0.02 256)',
        },
        border: 'oklch(0.91 0.01 256)',
        navy: '#0A0D12',
        accent: {
          green: '#00C461',
          violet: '#643AFF',
          orange: '#FF6E4D',
          coral: '#FF5561',
        },
      },
      fontFamily: {
        display: ['Space Grotesk', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        elevated: '0 30px 60px -30px rgba(3, 65, 137, 0.35)',
        card: '0 4px 24px -6px rgba(3, 65, 137, 0.18)',
      },
    },
  },
  plugins: [],
};
