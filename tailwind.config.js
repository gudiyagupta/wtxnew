/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./apps/buyer/**/*.{js,ts,jsx,tsx}",  // Add buyer folder
    "./apps/buyer/app/static/payx/**/*.{js,ts,jsx,tsx,html}",  // Include static files
    "./apps/buyer/components/**/*.{js,ts,jsx,tsx}",  // Include components
  ],
  theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: '#000000',
					foreground: '#FFFFFF',
					50: '#F2F2F2',
					100: '#E6E6E6',
					200: '#CCCCCC',
					300: '#B3B3B3',
					400: '#999999',
					500: '#808080',
					600: '#666666',
					700: '#4D4D4D',
					800: '#333333',
					900: '#1A1A1A',
				},
				secondary: {
					DEFAULT: '#FFFFFF',
					foreground: '#000000',
					50: '#FFFFFF',
					100: '#FAFAFA',
					200: '#F5F5F5',
					300: '#F0F0F0',
					400: '#DEDEDE',
					500: '#C2C2C2',
					600: '#979797',
					700: '#818181',
					800: '#606060',
					900: '#3C3C3C',
				},
				accent: {
					DEFAULT: '#0A84FF',
					foreground: '#FFFFFF',
					50: '#E5F2FF',
					100: '#CCE4FF',
					200: '#99CAFF',
					300: '#66AFFF',
					400: '#3395FF',
					500: '#007AFF',
					600: '#0062CC',
					700: '#004999',
					800: '#003166',
					900: '#001833',
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				dark: {
					DEFAULT: '#000000',
					100: '#121212',
					200: '#1E1E1E',
					300: '#2D2D2D',
					400: '#3D3D3D',
				},
				success: {
					DEFAULT: '#34C759',
					light: '#E6F7EB',
				}
			},
			boxShadow: {
				'feature': '0 4px 14px 0 rgba(0, 0, 0, 0.05)',
				'btn': '0 4px 14px 0 rgba(0, 0, 0, 0.1)',
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			keyframes: {
				'accordion-down': {
					from: { height: '0' },
					to: { height: 'var(--radix-accordion-content-height)' }
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: '0' }
				},
				'float': {
					'0%, 100%': { transform: 'translateY(0)' },
					'50%': { transform: 'translateY(-20px)' },
				},
				'pulse-light': {
					'0%, 100%': { opacity: '1' },
					'50%': { opacity: '0.7' },
				},
				'rotate-slow': {
					'0%': { transform: 'rotate(0deg)' },
					'100%': { transform: 'rotate(360deg)' },
				},
				'confetti': {
					'0%': { transform: 'translateY(0) rotate(0)' },
					'100%': { transform: 'translateY(-1000px) rotate(720deg)' },
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'float': 'float 6s ease-in-out infinite',
				'float-slow': 'float 8s ease-in-out infinite',
				'pulse-light': 'pulse-light 3s ease-in-out infinite',
				'rotate-slow': 'rotate-slow 15s linear infinite',
				'confetti': 'confetti 3s ease-in-out infinite',
			}
		}
	},
  plugins: [],
};

