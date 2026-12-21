export function SantaHat({ color = '#c82f44' }: { color?: string }) {
  return (
    <g stroke="#522d32" strokeWidth="2" strokeLinejoin="round">
      <path fill={color} d="M27 16Q31-9 47-10Q63-11 73 6L65 9L58 4L66 16Z"/>
      <path fill="#fff9e9" d="M26 13Q46 7 67 13C73 15 71 24 65 22Q46 17 28 23C21 25 20 15 26 13Z"/>
      <circle fill="#fff9e9" cx="73" cy="8" r="6"/>
    </g>
  );
}
