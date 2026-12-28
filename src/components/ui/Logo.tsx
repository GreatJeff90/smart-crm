export function Logo({
  size = 32,
  showText = true,
  inverted = false,
}: {
  size?: number;
  showText?: boolean;
  inverted?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="4" y="4" width="56" height="56" rx="14" fill="#196d5b" />
        <path
          d="M22 14h16l8 8v28a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4V18a4 4 0 0 1 4-4Z"
          fill="#d6f19b"
        />
        <path d="M38 14v8h8" stroke="#196d5b" strokeWidth="2.5" strokeLinejoin="round" />
        <path
          d="M24 30c2.2-2 4.4 2 6.6 0s4.4 2 6.6 0 2.8-1 4 0"
          stroke="#112f32"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M24 38c2.2-2 4.4 2 6.6 0s4.4 2 6.6 0 2.8-1 4 0"
          stroke="#112f32"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M24 46c2.2-1.8 4.4 1.8 6.6 0s4.4 1.8 6.6 0"
          stroke="#112f32"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>
      {showText && (
        <span
          className={`text-lg font-bold tracking-[-0.03em] ${
            inverted ? 'text-white' : 'text-[#172c32]'
          }`}
        >
          Smart CRM
        </span>
      )}
    </span>
  );
}
