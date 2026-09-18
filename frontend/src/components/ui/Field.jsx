export default function Field({ label, value, onChange, type = 'text', placeholder }) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold text-textSecondary mb-1.5">{label}</span>
      <input
        required
        value={value}
        type={type}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-10 px-3 rounded-lg border border-border bg-panelAlt outline-none focus:ring-2 focus:ring-accent text-sm"
      />
    </label>
  );
}
