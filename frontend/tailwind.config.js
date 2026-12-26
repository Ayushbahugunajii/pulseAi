/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        page: 'var(--pulse-bg, #F5F5F7)',
        panel: 'var(--pulse-surface, #FFFFFF)',
        panelAlt: 'var(--pulse-surface-alt, #EFEFF4)',
        nested: 'var(--pulse-fill, rgba(120, 120, 128, 0.12))',
        accent: 'var(--pulse-accent, #1D1D1F)',
        accentTint: 'var(--pulse-accent-tint, rgba(29, 29, 31, 0.08))',
        accentFg: 'var(--pulse-accent-fg, #FFFFFF)',
        btnBg: 'var(--pulse-btn-bg, #1D1D1F)',
        btnFg: 'var(--pulse-btn-fg, #FFFFFF)',
        textPrimary: 'var(--pulse-text, #1D1D1F)',
        textSecondary: 'var(--pulse-text-secondary, #6E6E73)',
        border: 'var(--pulse-border, rgba(29, 29, 31, 0.12))',
        danger: 'var(--pulse-danger, #D70015)',
        success: 'var(--pulse-success, #1B7A37)',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"Inter"', 'sans-serif'],
      },
      fontSize: {
        'hig-large-title': ['34px', { lineHeight: '41px', letterSpacing: '-0.022em', fontWeight: '700' }],
        'hig-title': ['28px', { lineHeight: '34px', letterSpacing: '-0.02em', fontWeight: '700' }],
        'hig-section': ['22px', { lineHeight: '28px', letterSpacing: '-0.015em', fontWeight: '600' }],
        'hig-card-group': ['17px', { lineHeight: '22px', letterSpacing: '-0.01em', fontWeight: '600' }],
        'hig-body': ['17px', { lineHeight: '22px', letterSpacing: '-0.008em', fontWeight: '400' }],
        'hig-dense': ['15px', { lineHeight: '20px', letterSpacing: '-0.005em', fontWeight: '400' }],
        'hig-footnote': ['13px', { lineHeight: '18px', letterSpacing: '0', fontWeight: '400' }],
        'hig-caption': ['12px', { lineHeight: '16px', letterSpacing: '0.01em', fontWeight: '500' }],
      },
      spacing: {
        'hig-1': 'var(--pulse-space-4, 4px)',
        'hig-2': 'var(--pulse-space-8, 8px)',
        'hig-3': 'var(--pulse-space-12, 12px)',
        'hig-4': 'var(--pulse-space-16, 16px)',
        'hig-6': 'var(--pulse-space-24, 24px)',
        'hig-8': 'var(--pulse-space-32, 32px)',
        'hig-12': 'var(--pulse-space-48, 48px)',
      },
      borderRadius: {
        DEFAULT: 'var(--pulse-radius-control, 10px)',
        control: 'var(--pulse-radius-control, 10px)',
        md: 'var(--pulse-radius-control, 10px)',
        lg: 'var(--pulse-radius-card, 14px)',
        xl: 'var(--pulse-radius-card, 14px)',
        '2xl': 'var(--pulse-radius-modal, 20px)',
        card: 'var(--pulse-radius-card, 14px)',
        modal: 'var(--pulse-radius-modal, 20px)',
        pill: '9999px',
      },
      boxShadow: {
        soft: 'var(--pulse-shadow-soft)',
        medium: 'var(--pulse-shadow-medium)',
        large: 'var(--pulse-shadow-glass)',
      },
      transitionDuration: {
        hig: '200ms',
      },
      transitionTimingFunction: {
        hig: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
      },
    },
  },
  plugins: [],
};
