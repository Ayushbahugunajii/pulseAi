/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        page: 'var(--pulse-page, #E8EDDF)',
        panel: 'var(--pulse-panel, #FFFFFF)',
        panelAlt: 'var(--pulse-panel-alt, #F4F7EF)',
        nested: 'var(--pulse-nested, #CFDBD5)',
        accent: 'var(--pulse-accent, #F5CB5C)',
        textPrimary: 'var(--pulse-text-primary, #242423)',
        textSecondary: 'var(--pulse-text-secondary, #333533)',
        border: 'var(--pulse-border, #CFDBD5)',
        danger: '#E15B5B',
        success: '#8FA898',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '10px',
        lg: '12px',
        md: '10px',
      },
      boxShadow: {
        soft: '0 1px 3px rgba(36,36,35,0.08), 0 1px 2px rgba(36,36,35,0.06)',
        medium: '0 4px 12px rgba(36,36,35,0.08), 0 2px 4px rgba(36,36,35,0.04)',
        large: '0 10px 30px rgba(36,36,35,0.10), 0 4px 8px rgba(36,36,35,0.06)',
      },
    },
  },
  plugins: [],
};
