import type { Config } from "tailwindcss";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			fontFamily: {
				sans: ['Plus Jakarta Sans', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
				display: ['Outfit', 'Plus Jakarta Sans', 'sans-serif'],
			},
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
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
				unesco: {
					blue: '#0077D7',
					'blue-light': '#38BDF8',
					'blue-dark': '#00529B',
					cyan: '#00E5FF',
					gold: '#F59E0B',
					navy: '#0A192F',
					'navy-deep': '#060E1A',
					'surface-dark': '#081226',
					'surface-light': '#F8FAFC'
				},
				// Kept for backward compatibility
				eduflow: {
					'blue-dark': '#0A192F',
					'purple': '#1E293B',
					'purple-light': '#334155',
					'teal': '#00E5FF',
					'pink': '#F43F5E',
					'gray-dark': '#0F172A',
					'gray-light': '#1E293B'
				}
			},
			boxShadow: {
				'glass-sm': '0 4px 16px 0 rgba(0, 119, 215, 0.06)',
				'glass': '0 8px 32px 0 rgba(0, 119, 215, 0.10)',
				'glass-lg': '0 16px 48px 0 rgba(0, 119, 215, 0.16)',
				'neon-blue': '0 0 25px -4px rgba(0, 119, 215, 0.45)',
				'neon-cyan': '0 0 25px -4px rgba(0, 229, 255, 0.45)',
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			keyframes: {
				'accordion-down': {
					from: { height: '0' },
					to: { height: 'var(--radix-accordion-content-height)' },
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: '0' },
				},
				'pulse-glow': {
					'0%, 100%': { 
						boxShadow: '0 0 12px 2px rgba(0, 119, 215, 0.35)',
						opacity: '0.85' 
					},
					'50%': { 
						boxShadow: '0 0 24px 6px rgba(0, 229, 255, 0.65)',
						opacity: '1' 
					},
				},
				'float': {
					'0%, 100%': {
						transform: 'translateY(0px)'
					},
					'50%': {
						transform: 'translateY(-8px)'
					}
				},
				'gradient-shift': {
					'0%': { 
						backgroundPosition: '0% 50%' 
					},
					'50%': { 
						backgroundPosition: '100% 50%' 
					},
					'100%': { 
						backgroundPosition: '0% 50%' 
					}
				},
				'shimmer': {
					'0%': { 
						backgroundPosition: '-200% 0'
					},
					'100%': { 
						backgroundPosition: '200% 0'
					}
				},
				'beacon': {
					'0%': {
						transform: 'scale(1)',
						opacity: '1'
					},
					'100%': {
						transform: 'scale(2.4)',
						opacity: '0'
					}
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'pulse-glow': 'pulse-glow 2.5s infinite',
				'float': 'float 5s ease-in-out infinite',
				'gradient-shift': 'gradient-shift 10s ease infinite',
				'shimmer': 'shimmer 2.5s infinite',
				'beacon': 'beacon 2s cubic-bezier(0, 0, 0.2, 1) infinite'
			}
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
