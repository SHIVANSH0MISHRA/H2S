import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background:      '#020d0f',
        surface:         'rgba(0,30,24,0.7)',
        'surface-2':     'rgba(0,210,160,0.06)',
        border:          'rgba(0,210,160,0.18)',
        'border-strong': 'rgba(0,210,160,0.4)',
        text:            '#d4f5ef',
        'text-2':        'rgba(180,240,220,0.65)',
        'text-3':        'rgba(180,240,220,0.35)',
        accent:          '#00d2a0',
        'accent-light':  'rgba(0,210,160,0.1)',
        'accent-hover':  '#00b88a',
        amber:           '#f59e0b',
        'amber-light':   'rgba(245,158,11,0.12)',
        'amber-hover':   '#d97706',
        success:         '#00d2a0',
        'success-light': 'rgba(0,210,160,0.1)',
        warning:         '#f59e0b',
        'warning-light': 'rgba(245,158,11,0.12)',
        danger:          '#ef4444',
        'danger-light':  'rgba(239,68,68,0.1)',
      },
      fontFamily: {
        sans:    ['Rajdhani', 'sans-serif'],
        mono:    ['Share Tech Mono', 'monospace'],
        display: ['Orbitron', 'monospace'],
      },
      boxShadow: {
        'sm':   '0 1px 2px 0 rgba(0,210,160,0.08)',
        'md':   '0 2px 8px 0 rgba(0,210,160,0.12)',
        'lg':   '0 4px 24px 0 rgba(0,210,160,0.18)',
        'glow': '0 0 24px rgba(0,210,160,0.4)',
        'amber-glow': '0 0 24px rgba(245,158,11,0.4)',
      },
      animation: {
        'fade-up':  'fadeUp 0.4s ease-out forwards',
        'fade-in':  'fadeIn 0.3s ease-out forwards',
        'spin-slow':'gear-cw 14s linear infinite',
        'blink':    'blink 2s infinite',
      },
    },
  },
  plugins: [],
};
export default config;
