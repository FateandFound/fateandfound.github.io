export default function WildlifeAtmosphere() {
  return (
    <div className="ff-wildlife" aria-hidden="true">
      {[0, 1, 2, 3].map((bird) => (
        <div className={`ff-bird-flight ff-bird-flight-${bird + 1}`} key={bird}>
          <svg viewBox="0 0 64 38" role="presentation">
            <path className="ff-bird-body" d="M25 20 Q31 15 38 19 L47 17 L41 23 Q33 27 25 20Z" />
            <path className="ff-bird-wing ff-bird-wing-left" d="M29 20 Q16 3 3 7 Q12 17 29 20Z" />
            <path className="ff-bird-wing ff-bird-wing-right" d="M31 20 Q44 3 58 7 Q48 17 31 20Z" />
            <path className="ff-bird-tail" d="M26 20 L17 17 L21 23Z" />
          </svg>
        </div>
      ))}
    </div>
  );
}
