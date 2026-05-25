/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'astor': {
          bg:       '#050B18',
          surface:  '#0A1628',
          panel:    '#0F1E35',
          border:   '#1A3A5C',
          blue:     '#00D4FF',
          violet:   '#8B5CF6',
          pink:     '#EC4899',
          green:    '#10FFAA',
          text:     '#E2EAF4',
          muted:    '#6B8BAD',
        }
      },
      fontFamily: {
        heading: ['Orbitron', 'monospace'],
        body:    ['Sora', 'sans-serif'],
        mono:    ['JetBrains Mono', 'monospace'],
      },
      backgroundImage: {
        'astor-gradient': 'linear-gradient(135deg, #050B18 0%, #0A1628 50%, #050B18 100%)',
        'neon-glow':      'linear-gradient(90deg, #00D4FF, #8B5CF6)',
      },
      boxShadow: {
        'neon-blue':   '0 0 20px rgba(0, 212, 255, 0.3)',
        'neon-violet': '0 0 20px rgba(139, 92, 246, 0.3)',
        'neon-green':  '0 0 20px rgba(16, 255, 170, 0.3)',
        'glass':       '0 8px 32px rgba(0, 0, 0, 0.4)',
      },
      animation: {
        'pulse-slow':   'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float':        'float 6s ease-in-out infinite',
        'glow':         'glow 2s ease-in-out infinite alternate',
        'scan':         'scan 3s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-10px)' },
        },
        glow: {
          '0%':   { boxShadow: '0 0 10px rgba(0, 212, 255, 0.3)' },
          '100%': { boxShadow: '0 0 30px rgba(0, 212, 255, 0.8)' },
        },
        scan: {
          '0%':   { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};
