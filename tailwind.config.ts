import type { Config } from "tailwindcss";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{js,ts,jsx,tsx,mdx}",
		"./components/**/*.{js,ts,jsx,tsx,mdx}",
		"./app/**/*.{js,ts,jsx,tsx,mdx}",
	],
	theme: {
		extend: {
			colors: {
				primary: "rgb(174 23 77)",
				secondary: "rgb(228 228 231)",
				background: 'var(--background)',
				foreground: 'var(--foreground)',
				highlight: 'rgb(190 24 93)',
				strong: 'rgb(70 70 70)',
				faint: 'rgb(113 113 113)',
			},
			borderRadius: {
				DEFAULT: '0.5rem',
			},
			borderColor: {
				DEFAULT: 'rgb(209 213 219)',
			},
			boxShadow: {
				DEFAULT: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
				hover: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
			},
			dropShadow: {
				DEFAULT: '0 1.0px 1.0px rgba(0,0,0,0.8)',
				faint: '0 0.6px 0.6px rgba(0,0,0,0.8)',
			},
			fontFamily: {
				newsreader: ['Newsreader'],
			},
			keyframes: {
				fadeIn: {
					'0%': { opacity: '0' },
					'100%': { opacity: '1' }
				},
				fadeInSlideIn: {
					'0%': { opacity: '0', transform: 'translateY(1rem) translateX(-50%)' },
					'100%': { opacity: '1', transform: 'translateY(0) translateX(-50%)' },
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
				fadeIn: 'fadeIn 0.5s ease-in',
				fadeInSlideIn: 'fadeInSlideIn 0.5s ease-out',
				'slide-left': 'slide-left 0.5s ease-out',
				'slide-right': 'slide-right 0.5s ease-out',
			},
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
