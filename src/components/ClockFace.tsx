interface Props {
  hour: number;
  highlight?: 'hour' | 'minute' | null;
  onHand?: (hand: 'hour' | 'minute') => void;
  onFace?: () => void;
  className?: string;
}

/** Analóg óra SVG-ben: piros, rövid kismutató és sötét, hosszú nagymutató (egész órák). */
export function ClockFace({ hour, highlight = null, onHand, onFace, className = '' }: Props) {
  const hourDeg = (hour % 12) * 30;
  const handStyle = (deg: number) => ({
    transform: `rotate(${deg}deg)`,
    transformOrigin: '100px 100px',
    transition: 'transform 0.7s cubic-bezier(0.34, 1.56, 0.64, 1)',
  });

  return (
    <svg viewBox="0 0 200 200" className={className} onClick={onFace} role="img" aria-label={`${hour} óra`}>
      <circle cx="100" cy="100" r="94" fill="#fff" stroke="#3b82f6" strokeWidth="8" />
      {Array.from({ length: 12 }, (_, i) => {
        const n = i + 1;
        const a = (n * 30 * Math.PI) / 180;
        return (
          <text
            key={n}
            x={100 + 72 * Math.sin(a)}
            y={100 - 72 * Math.cos(a) + 7}
            textAnchor="middle"
            fontSize="20"
            fontWeight="900"
            fill="#334155"
          >
            {n}
          </text>
        );
      })}
      {/* nagymutató (mindig a 12-esen) */}
      <g
        onClick={(e) => {
          if (!onHand) return;
          e.stopPropagation();
          onHand('minute');
        }}
        style={{ cursor: onHand ? 'pointer' : 'default' }}
      >
        {highlight === 'minute' && (
          <line x1="100" y1="100" x2="100" y2="26" stroke="#facc15" strokeWidth="18" strokeLinecap="round" className="hand-glow" />
        )}
        <line x1="100" y1="108" x2="100" y2="26" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
        <line x1="100" y1="104" x2="100" y2="26" stroke="transparent" strokeWidth="30" />
      </g>
      {/* kismutató */}
      <g
        style={{ ...handStyle(hourDeg), cursor: onHand ? 'pointer' : 'default' }}
        onClick={(e) => {
          if (!onHand) return;
          e.stopPropagation();
          onHand('hour');
        }}
      >
        {highlight === 'hour' && (
          <line x1="100" y1="100" x2="100" y2="52" stroke="#facc15" strokeWidth="24" strokeLinecap="round" className="hand-glow" />
        )}
        <line x1="100" y1="110" x2="100" y2="52" stroke="#ef4444" strokeWidth="11" strokeLinecap="round" />
        <line x1="100" y1="104" x2="100" y2="52" stroke="transparent" strokeWidth="34" />
      </g>
      <circle cx="100" cy="100" r="7" fill="#facc15" stroke="#1e293b" strokeWidth="2" />
    </svg>
  );
}
