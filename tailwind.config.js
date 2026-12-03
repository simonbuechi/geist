/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        hand: ['"Playwrite NO"', 'cursive'],
        sans: ['"Playwrite DE Grund"', 'cursive'],
        serif: ['"Playwrite DE Grund"', 'cursive'],
      },
      fontSize: {
        '3xs': ['0.625rem', { lineHeight: '0.875rem' }],   // 10px
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],      // 11px
        'xs': ['0.78125rem', { lineHeight: '1.15rem' }],   // 12.5px
        'sm': ['0.875rem', { lineHeight: '1.35rem' }],     // 14px
        'base': ['0.9375rem', { lineHeight: '1.45rem' }],  // 15px
        'lg': ['1.0625rem', { lineHeight: '1.55rem' }],    // 17px
      },
      borderWidth: {
        '1.5': '1.5px',
      },
      boxShadow: {
        'notebook': '0 6px 22px -6px rgba(68, 56, 46, 0.10), 0 2px 6px -2px rgba(68, 56, 46, 0.05)',
        'pencil': '0 3px 10px -3px rgba(74, 62, 52, 0.10)',
        'pencil-sm': '0 1px 4px -1px rgba(74, 62, 52, 0.08)',
        'pencil-lg': '0 8px 28px -6px rgba(74, 62, 52, 0.14)',
      },
      colors: {
        paper: {
          desk: '#F3EDE2',
          sheet: '#FCF9F4',
          warm: '#F7F1E7',
          subtle: '#EFE6D8',
          darkDesk: '#191614',
          darkSheet: '#231F1C',
          darkWarm: '#2B2521',
        },
        ink: {
          primary: '#332B25',
          secondary: '#6E6258',
          muted: '#9A8D82',
          darkPrimary: '#EAE2D9',
          darkSecondary: '#A89B8F',
          darkMuted: '#70655B',
        },
        body: {
          light: '#FAF1ED',
          border: '#C46345',
          accent: '#C46345',
          darkBg: '#2C211D',
          darkBorder: '#E2876B',
          badge: '#C46345',
        },
        mind: {
          light: '#F1F6F1',
          border: '#557659',
          accent: '#557659',
          darkBg: '#1E2820',
          darkBorder: '#89B08E',
          badge: '#557659',
        },
        soul: {
          light: '#F9F1F4',
          border: '#9E5870',
          accent: '#9E5870',
          darkBg: '#2A1F24',
          darkBorder: '#D48BA3',
          badge: '#9E5870',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.25s ease-out',
        'slide-up': 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        'scale-in': 'scaleIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.97)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      }
    },
  },
  plugins: [],
}
