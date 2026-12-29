/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        gh: {
          darkBg: '#0d1117',
          darkSurface: '#161b22',
          darkElevated: '#21262d',
          darkBorder: '#30363d',
          darkText: '#e6edf3',
          darkMuted: '#8b949e',
          lightBg: '#ffffff',
          lightSurface: '#f6f8fa',
          lightElevated: '#eaeef2',
          lightBorder: '#d0d7de',
          lightText: '#1f2328',
          lightMuted: '#59636e',
          accent: '#2f81f7',
          success: '#238636',
          successBright: '#3fb950',
          warning: '#d29922',
          danger: '#f85149',
        },
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          '"Noto Sans"',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
        mono: [
          'ui-monospace',
          'SFMono-Regular',
          '"SF Mono"',
          'Menlo',
          'Consolas',
          '"Liberation Mono"',
          'monospace',
        ],
      },
    },
  },
  plugins: [],
};
