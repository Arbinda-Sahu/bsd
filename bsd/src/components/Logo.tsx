export function Logo({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="Bhojpuri Samaaj Dhakuakhana">
      <circle cx="32" cy="32" r="30" fill="#7a1f2b" />
      <circle cx="32" cy="32" r="24" fill="#f59e0b" />
      <circle cx="32" cy="32" r="20" fill="none" stroke="#4a131a" strokeWidth="1.5" />
      <text x="32" y="38" textAnchor="middle" fontSize="15" fontWeight="700" fill="#4a131a" fontFamily="Georgia, serif">
        BSD
      </text>
    </svg>
  );
}
