/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          light: '#FAF7F2',
          DEFAULT: '#F5F0E6',
          dark: '#EFE8DA',
          edge: '#E5DDCB',
          line: '#E0D6C2',
        },
        forest: {
          light: '#3D6958',
          DEFAULT: '#315447',
          dark: '#274238',
          deep: '#1C3129',
        },
        ink: {
          pure: '#1A211E',
          DEFAULT: '#29332F',
          soft: '#42514B',
          muted: '#62736C',
          faint: '#8E9E97',
        },
        terracotta: {
          light: '#F5EBE8',
          DEFAULT: '#BE684D',
          dark: '#A35339',
          border: '#DFC2B9',
        },
        mustard: {
          light: '#FAF3E3',
          DEFAULT: '#D5A64E',
          dark: '#B68832',
          border: '#E8D2A4',
        },
        sage: {
          light: '#F2F5EF',
          DEFAULT: '#DFE6D9',
          dark: '#BDCDB4',
          border: '#CAD7C2',
        }
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Menlo', 'Consolas', 'monospace'],
      },
      boxShadow: {
        'paper-sm': '0 1px 2px 0 rgba(41, 51, 47, 0.05)',
        'paper': '0 3px 6px -1px rgba(41, 51, 47, 0.07), 0 2px 4px -2px rgba(41, 51, 47, 0.04)',
        'paper-lg': '0 10px 25px -3px rgba(41, 51, 47, 0.08), 0 4px 6px -4px rgba(41, 51, 47, 0.04)',
        'paper-lift': '0 12px 30px -5px rgba(41, 51, 47, 0.12), 0 6px 10px -6px rgba(41, 51, 47, 0.06)',
        'notebook-spine': 'inset 4px 0 0 0 #315447, 0 8px 24px rgba(41, 51, 47, 0.09)',
      }
    },
  },
  plugins: [],
}

