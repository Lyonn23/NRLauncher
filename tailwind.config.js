git push -f origin v1.0.1/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/renderer/index.html', './src/renderer/src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#090707',
          900: '#0C0A0A',
          850: '#120E0E',
          800: '#161212',
          750: '#1C1616',
          700: '#241B1B',
          600: '#2E2222'
        },
        crimson: {
          950: '#3B0E0A',
          900: '#4A1010',
          800: '#6E1414',
          700: '#991B1B',
          600: '#C41E1E',
          500: '#D92626',
          400: '#EF4444'
        },
        gold: {
          600: '#C98A00',
          500: '#F5B316',
          400: '#FFCA3A',
          300: '#FFE14D'
        },
        ivory: {
          100: '#F7F3F0',
          300: '#C8B9B6',
          400: '#A89996',
          500: '#7D6E6B'
        }
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'system-ui', 'sans-serif'],
        display: ['Cinzel', 'Montserrat', 'Segoe UI', 'sans-serif'],
        mono: ['JetBrains Mono', 'Cascadia Code', 'Consolas', 'monospace']
      },
      boxShadow: {
        crimson: '0 8px 30px -6px rgba(217, 38, 38, 0.45)',
        gold: '0 8px 24px -6px rgba(245, 179, 22, 0.35)'
      }
    }
  },
  plugins: []
}
