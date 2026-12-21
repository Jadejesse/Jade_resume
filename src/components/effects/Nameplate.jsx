// Chromatic slices only affect decorative copies. Assistive technology gets one name.
export default function Nameplate({ name, period = false }) {
  return <h1 className="nameplate">
    <span className="name-ink">{name}</span>{period && <span aria-hidden="true" className="period">.</span>}
    <span aria-hidden="true" className="chromatic">{name}</span>
    <span aria-hidden="true" className="chromatic echo">{name}</span>
  </h1>;
}
