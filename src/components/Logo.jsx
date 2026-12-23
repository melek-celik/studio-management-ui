import { useId } from "react";

// Mova logosu: üç yapraklı nilüfer. Ortada adaçayı, yanlarda lavanta ve pudra gülü.
// Hareketi (açılan, yükselen form) ve botanik fikri tek işaretle anlatır; harf kullanılmaz.
export default function Logo({ size = 48 }) {
  const id = useId().replace(/:/g, "");
  const petal = "M0 -21 C9 -12 10.5 5 0 15 C-10.5 5 -9 -12 0 -21 Z";
  return (
    <svg className="logo" width={size} height={size} viewBox="-24 -24 48 48" role="img" aria-label="Mova Studio">
      <defs>
        <linearGradient id={`c${id}`} x1="0" y1="-21" x2="0" y2="15" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#c3f2dc" />
          <stop offset="1" stopColor="#58b995" />
        </linearGradient>
        <linearGradient id={`v${id}`} x1="0" y1="-21" x2="0" y2="15" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#d3c9fb" />
          <stop offset="1" stopColor="#8472d8" />
        </linearGradient>
        <linearGradient id={`p${id}`} x1="0" y1="-21" x2="0" y2="15" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fbd0de" />
          <stop offset="1" stopColor="#dc7a9b" />
        </linearGradient>
      </defs>
      <g transform="translate(0 7)">
        <path d={petal} transform="rotate(-42 0 15)" fill={`url(#v${id})`} opacity="0.95" />
        <path d={petal} transform="rotate(42 0 15)" fill={`url(#p${id})`} opacity="0.95" />
        <path d={petal} transform="scale(1 1.04)" fill={`url(#c${id})`} stroke="#0f1438" strokeOpacity="0.35" strokeWidth="0.8" />
      </g>
    </svg>
  );
}
