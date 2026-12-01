export function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#F2FBF7]"
    >
      {/* Multi-layered static radial gradient washes (4-color emerald/sage/mint palette, zero blur cost) */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: [
            'radial-gradient(circle at 12% 14%, rgba(16, 185, 129, 0.22) 0%, transparent 42%)',
            'radial-gradient(circle at 88% 18%, rgba(5, 150, 105, 0.16) 0%, transparent 40%)',
            'radial-gradient(circle at 78% 82%, rgba(110, 231, 183, 0.28) 0%, transparent 46%)',
            'radial-gradient(circle at 18% 84%, rgba(6, 78, 59, 0.10) 0%, transparent 44%)',
          ].join(', '),
        }}
      />

      {/* Subtle Pinterest-inspired diagonal architectural lines & orbital rings */}
      <svg
        className="absolute inset-0 h-full w-full opacity-55"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <line x1="-80" y1="620" x2="540" y2="-60" stroke="#A7F3D0" strokeWidth="1.2" />
        <line x1="860" y1="960" x2="1520" y2="240" stroke="#A7F3D0" strokeWidth="1.2" />
        <line x1="220" y1="960" x2="1180" y2="-40" stroke="#D1FAE5" strokeWidth="1" />
        <circle cx="140" cy="180" r="64" stroke="#6EE7B7" strokeWidth="1.2" />
        <circle cx="1310" cy="720" r="96" stroke="#6EE7B7" strokeWidth="1.2" />
        <circle cx="1220" cy="140" r="8" fill="#10B981" fillOpacity="0.35" />
        <circle cx="260" cy="760" r="6" fill="#065F46" fillOpacity="0.28" />
        <circle cx="720" cy="90" r="5" fill="#34D399" fillOpacity="0.45" />
      </svg>
    </div>
  );
}
