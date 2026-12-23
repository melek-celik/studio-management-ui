import { statusTone } from "../utils/format.js";

export default function Badge({ children, tone }) {
  return <span className={`badge tone-${tone || statusTone[children] || "accent"}`}>{children}</span>;
}
