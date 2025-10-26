/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#4FD1C5', // Ana Sui mavisi
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
        },
        accent: {
          50: '#faf5ff',
          100: '#f3e8ff',
          200: '#e9d5ff',
          300: '#d8b4fe',
          400: '#c084fc',
          500: '#7C3AED', // İkincil mor ton
          600: '#9333ea',
          700: '#7c2d12',
          800: '#6b21a8',
          900: '#581c87',
        },
        background: {
          primary: '#0D1117', // Koyu arka plan
          secondary: '#1E2329', // Yüzey rengi
        },
        text: {
          primary: '#E6E8EB', // Ana yazı rengi
          secondary: '#9CA3AF', // İkincil yazı rengi
        },
        hover: {
          primary: '#22D3EE', // Hover efekti
          secondary: '#8B5CF6', // İkincil hover
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
