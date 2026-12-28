// The village backdrop, drifting leaves and the smoke that covers each page change.

export function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <div className="rays" />
      <div className="sun" />
      <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMax slice">
        <path className="far" d="M0 120L60 60L105 105L170 35L240 112L300 58L400 130V220H0Z" />
        <path className="mid" d="M0 160Q70 112 140 152T270 146T400 150V220H0Z" />
        <path
          className="near"
          d="M0 220V182L14 180L42 160L70 180L84 182V190H112V168L98 170L134 144L170 170L156 168V190H214L232 176L250 190H268V172L256 174L296 150L336 174L322 172V188H352L378 170L400 184V220Z"
        />
      </svg>
    </div>
  );
}

export function Leaves() {
  return (
    <div className="leaves" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            animationDelay: `${-(i * 1.7)}s`,
            animationDuration: `${7 + (i % 5)}s`,
          }}
        />
      ))}
    </div>
  );
}

export function Smoke() {
  return (
    <div className="smoke" aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => (
        <span key={i} />
      ))}
    </div>
  );
}
