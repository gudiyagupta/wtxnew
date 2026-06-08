/** @type {import('tailwindcss').Config} */
module.exports = {
  important: '.contact-us-page',
  content: [
    './apps/buyer/components/contact-us/**/*.{ts,tsx}',
    './apps/buyer/app/(static)/contact-us/**/*.{ts,tsx}',
  ],
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      screens: {
        xs: '375px',
      },
      fontFamily: {
        display: ['"Sora"', 'system-ui', 'sans-serif'],
      },
      colors: {
        background: '#FFFFFF',
        foreground: '#0A0D12',
        surface: '#F3F4F8',
        card: {
          DEFAULT: '#FFFFFF',
          foreground: '#0A0D12',
        },
        primary: {
          DEFAULT: '#034189',
          foreground: '#FFFFFF',
          deep: '#0A0D12',
        },
        secondary: {
          DEFAULT: '#F3F4F8',
          foreground: '#0A0D12',
        },
        muted: {
          DEFAULT: '#F3F4F8',
          foreground: '#4B5563',
        },
        accent: {
          DEFAULT: '#F3F4F8',
          foreground: '#034189',
        },
        success: '#00C461',
        destructive: {
          DEFAULT: '#FF5561',
          foreground: '#FFFFFF',
        },
        border: '#E5E7EF',
        input: '#E5E7EF',
        ring: '#034189',
      },
    },
  },
  plugins: [],
};
