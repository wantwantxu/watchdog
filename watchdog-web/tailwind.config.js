// SPDX-License-Identifier: MIT
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Microsoft YaHei', 'sans-serif'],
        mono: ['JetBrains Mono', 'Inter', 'PingFang SC', 'Microsoft YaHei', 'monospace']
      },
      colors: {
        brand: { 50: '#EFF6FF', 100: '#DBEAFE', 500: '#3B82F6', 600: '#2563EB', 700: '#1D4ED8' },
        surface: '#F5F7FA',
        borderLight: '#E4E7ED'
      }
    }
  },
  plugins: []
}
