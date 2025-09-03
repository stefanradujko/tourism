import type { Config } from 'tailwindcss'

export default {
	darkMode: ['class'],
	content: [
		'./pages/**/*.{js,ts,jsx,tsx,mdx}',
		'./components/**/*.{js,ts,jsx,tsx,mdx}',
		'./app/**/*.{js,ts,jsx,tsx,mdx}',
	],
	theme: {
		fontFamily: {
			sans: ['var(--font-montserrat)', 'Montserrat', 'sans-serif'],
		},
		extend: {
			colors: {
				primary: 'var(--primary)',
				secondary: 'var(--secondary)',
				background: 'var(--background)',
				foreground: 'var(--foreground)',
				highlight: 'var(--highlight)',
				strong: 'var(--strong)',
				faint: 'var(--faint)',
				icon: 'var(--icon)',
				'border-faint': 'var(--border-faint)',
			},
			borderRadius: {
				DEFAULT: 'var(--border-radius)',
			},
			borderColor: {
				DEFAULT: 'var(--border)',
			},
			boxShadow: {
				DEFAULT: 'var(--box-shadow)',
				hover: 'var(--hover-box-shadow)',
			},
			dropShadow: {
				DEFAULT: 'var(--drop-shadow)',
				faint: 'var(--faint-shadow)',
			},
			backgroundImage: {
				'primary-gradient': 'var(--primary-gradient)',
				'highlight-gradient': 'var(--highlight-gradient)',
				'faint-gradient': 'var(--faint-gradient)',
			},
			keyframes: {
				fadeIn: {
					'0%': { opacity: '0' },
					'100%': { opacity: '1' }
				},
				fadeInRiseUp: {
					'0%': { transform: 'translateY(2rem)', opacity: '0' },
					'100%': { transform: 'translateY(0)', opacity: '1' }
				},
				fadeInSlideIn: {
					'0%': { opacity: '0', transform: 'translateY(calc(-50% + 1rem)) translateX(-50%)' },
					'100%': { opacity: '1', transform: 'translateY(-50%) translateX(-50%)' },
				},
				'slide-left': {
					'0%': { transform: 'translateX(100%)' },
					'100%': { transform: 'translateX(0)' }
				},
				'slide-right': {
					'0%': { transform: 'translateX(-100%)' },
					'100%': { transform: 'translateX(0)' }
				},
			},
			animation: {
				fadeIn: 'fadeIn 0.2s ease-in',
				fadeInSlow: 'fadeIn 0.5s ease-in',
				fadeInRiseUp: 'fadeInRiseUp',
				fadeInSlideIn: 'fadeInSlideIn 0.5s ease-out',
				'slide-left': 'slide-left 0.5s ease-out',
				'slide-right': 'slide-right 0.5s ease-out',
			},
		}
	},
	plugins: [require('tailwindcss-animate')],
} satisfies Config;
