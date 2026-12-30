interface FaceGuideProps {
  view: "front" | "left" | "right";
  className?: string;
}

export function FaceGuide({ view, className }: FaceGuideProps) {
  return (
    <svg viewBox="0 0 200 260" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      {view === "front" && (
        <ellipse cx="100" cy="120" rx="65" ry="85" stroke="#d6b15c" strokeWidth="2" strokeDasharray="8 4" opacity="0.85" />
      )}
      {view === "left" && (
        <path d="M130 35 C80 35, 60 80, 60 130 C60 180, 80 220, 110 230 C120 220, 130 190, 130 130 Z" stroke="#d6b15c" strokeWidth="2" strokeDasharray="8 4" opacity="0.85" />
      )}
      {view === "right" && (
        <path d="M70 35 C120 35, 140 80, 140 130 C140 180, 120 220, 90 230 C80 220, 70 190, 70 130 Z" stroke="#d6b15c" strokeWidth="2" strokeDasharray="8 4" opacity="0.85" />
      )}
      <text x="100" y="250" textAnchor="middle" fill="#d6b15c" fontSize="14" fontWeight="bold" opacity="0.95">
        {view === "front" ? "Front View" : view === "left" ? "Left Side" : "Right Side"}
      </text>
    </svg>
  );
}
