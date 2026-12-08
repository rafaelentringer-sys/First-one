/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#8B5CF6',
        background: '#0F0F1A',
        card: '#1E293B',
        tiktok: '#FF0050',
        youtube: '#FF0000',
        success: '#10B981',
        text: '#F3F4F6',
        muted: '#9CA3AF'
      }
    },
  },
  plugins: [],
}
