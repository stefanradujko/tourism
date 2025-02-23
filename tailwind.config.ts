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
				secondary: "#363636",
				border: '',
				hover: '',
				background: 'var(--background)',
				foreground: 'var(--foreground)'
			},
			fontFamily: {
				newsreader: ['Newsreader'],
			},
			keyframes: {
				fadeInSlideIn: {
					'0%': { opacity: '0', transform: 'translateY(1rem) translateX(-50%)' },
					'100%': { opacity: '1', transform: 'translateY(0) translateX(-50%)' },
				},
			},
			animation: {
				fadeInSlideIn: 'fadeInSlideIn 0.5s ease-out forwards',
			},
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
