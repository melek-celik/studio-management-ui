import { percent } from "../utils/format.js";

// Doluluk çubuğu: dolu = mercan, yoğun = amber, rahat = nane
export default function Meter({ value, max }) {
  const p = percent(value, max);
  const tone = p >= 100 ? "coral" : p >= 75 ? "amber" : "mint";
  return (
    <span className={`meter-wrap tone-${tone}`}>
      <span className="meter"><span style={{ "--w": `${Math.min(p, 100)}%` }} /></span>
      <small>{value}/{max}</small>
    </span>
  );
}
