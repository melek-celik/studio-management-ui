import { initials } from "../utils/format.js";

export default function Avatar({ name, tone = "accent", size }) {
  return <span className={`avatar tone-${tone} ${size === "lg" ? "avatar-lg" : ""}`}>{initials(name)}</span>;
}
