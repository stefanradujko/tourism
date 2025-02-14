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
				background: 'var(--background)',
				foreground: 'var(--foreground)'
			},
			fontFamily: {
				newsreader: ['Newsreader'],
			},
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
