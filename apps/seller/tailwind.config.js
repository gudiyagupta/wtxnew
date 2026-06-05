const path = require('path');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    path.join(__dirname, 'app/**/*.{js,ts,jsx,tsx}'),
    path.join(__dirname, 'components/**/*.{js,ts,jsx,tsx}'),
    path.join(__dirname, 'src/**/*.{js,ts,jsx,tsx}'),
  ],
  corePlugins: {
    // Disable Preflight so Tailwind's CSS reset doesn't break existing seller pages
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        // Brand palette — inline oklch values so `/XX` opacity modifiers work
        ink: {
          DEFAULT: 'oklch(0.17 0.012 256 / <alpha-value>)',
          foreground: 'oklch(0.98 0.004 270 / <alpha-value>)',
        },
        brand: {
          DEFAULT: 'oklch(0.44 0.122 256 / <alpha-value>)',
          foreground: 'oklch(0.99 0 0 / <alpha-value>)',
          bright: 'oklch(0.64 0.155 252 / <alpha-value>)',
        },
        emerald: {
          DEFAULT: 'oklch(0.73 0.184 156 / <alpha-value>)',
          foreground: 'oklch(0.17 0.012 256 / <alpha-value>)',
        },
        violet: 'oklch(0.53 0.25 285 / <alpha-value>)',
        ember: 'oklch(0.72 0.166 41 / <alpha-value>)',
        coral: 'oklch(0.68 0.2 18 / <alpha-value>)',
        surface: 'oklch(0.969 0.004 270 / <alpha-value>)',
        // Semantic / themeable colors — driven by CSS variables in :root
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        card: {
          DEFAULT: 'var(--card)',
          foreground: 'var(--card-foreground)',
        },
        popover: {
          DEFAULT: 'var(--popover)',
          foreground: 'var(--popover-foreground)',
        },
        primary: {
          DEFAULT: 'var(--primary)',
          foreground: 'var(--primary-foreground)',
        },
        secondary: {
          DEFAULT: 'var(--secondary)',
          foreground: 'var(--secondary-foreground)',
        },
        muted: {
          DEFAULT: 'var(--muted)',
          foreground: 'var(--muted-foreground)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          foreground: 'var(--accent-foreground)',
        },
        destructive: {
          DEFAULT: 'var(--destructive)',
          foreground: 'var(--destructive-foreground)',
        },
        border: 'var(--border)',
        input: 'var(--input)',
        ring: 'var(--ring)',
        chart: {
          1: 'var(--chart-1)',
          2: 'var(--chart-2)',
          3: 'var(--chart-3)',
          4: 'var(--chart-4)',
          5: 'var(--chart-5)',
        },
      },
      fontFamily: {
        display: ['Sora', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        sm: 'calc(var(--radius) - 4px)',
        md: 'calc(var(--radius) - 2px)',
        lg: 'var(--radius)',
        xl: 'calc(var(--radius) + 4px)',
        '2xl': 'calc(var(--radius) + 8px)',
        '3xl': 'calc(var(--radius) + 12px)',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(10,13,18,0.04), 0 8px 30px rgba(10,13,18,0.06)',
        glow: '0 20px 60px -20px color-mix(in oklab, oklch(0.73 0.184 156) 45%, transparent)',
      },
    },
  },
  plugins: [],
}
