export default function HangmanFigure({ mistakes }) {
  return (
    <svg viewBox="0 0 200 250" className="w-48 h-48 md:w-56 md:h-56" strokeLinecap="round">
      <line x1="20" y1="230" x2="180" y2="230" stroke="#00c3ff" strokeWidth="4" />
      <line x1="60" y1="230" x2="60" y2="20" stroke="#00c3ff" strokeWidth="4" />
      <line x1="60" y1="20" x2="130" y2="20" stroke="#00c3ff" strokeWidth="4" />
      <line x1="130" y1="20" x2="130" y2="50" stroke="#00c3ff" strokeWidth="4" />
      {mistakes >= 1 && <circle cx="130" cy="70" r="20" stroke="white" strokeWidth="3" fill="none" />}
      {mistakes >= 2 && <line x1="130" y1="90" x2="130" y2="155" stroke="white" strokeWidth="3" />}
      {mistakes >= 3 && <line x1="130" y1="105" x2="100" y2="135" stroke="white" strokeWidth="3" />}
      {mistakes >= 4 && <line x1="130" y1="105" x2="160" y2="135" stroke="white" strokeWidth="3" />}
      {mistakes >= 5 && <line x1="130" y1="155" x2="100" y2="195" stroke="white" strokeWidth="3" />}
      {mistakes >= 6 && <line x1="130" y1="155" x2="160" y2="195" stroke="white" strokeWidth="3" />}
    </svg>
  );
}
