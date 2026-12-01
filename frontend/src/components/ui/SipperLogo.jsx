export default function SipperLogo({ size = 20, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-label="Sipper Logo"
    >
      {/* Distinct Sipper rounded plum badge with subtle chat-tail corner */}
      <path
        d="M6 2H26C28.2091 2 30 3.79086 30 6V23C30 25.2091 28.2091 27 26 27H11.5L5.5 30.5C4.5 31.1 3.3 30.35 3.4 29.2L3.8 25.8C2.7 25.1 2 24.1 2 23V6C2 3.79086 3.79086 2 6 2Z"
        fill="url(#sipper_bg)"
      />
      {/* Modified 4-pill pinwheel hash for Sipper identity */}
      <rect x="10" y="7" width="3.5" height="9" rx="1.75" fill="#36C5F0" />
      <rect x="18.5" y="13" width="3.5" height="9" rx="1.75" fill="#2EB67D" />
      <rect x="7" y="13.5" width="9" height="3.5" rx="1.75" fill="#E01E5A" />
      <rect x="16" y="9" width="9" height="3.5" rx="1.75" fill="#F5CB5C" />
      {/* Central Sipper pulse spark dot */}
      <circle cx="16" cy="14.5" r="2" fill="#FFFFFF" />
      <defs>
        <linearGradient
          id="sipper_bg"
          x1="2"
          y1="2"
          x2="30"
          y2="30"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#4A154B" />
          <stop offset="1" stopColor="#2B0B30" />
        </linearGradient>
      </defs>
    </svg>
  );
}
