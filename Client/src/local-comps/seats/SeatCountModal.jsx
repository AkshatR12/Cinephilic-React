import { useEffect, useRef, useState } from 'react';

function getVehicleVariant(count) {
  if (count <= 1) return 'bicycle';
  if (count === 2) return 'scooter';
  if (count === 3) return 'auto';
  if (count === 4) return 'hatchback';
  if (count === 5) return 'sedan';
  if (count === 6) return 'suv';
  if (count === 7 || count === 8) return 'van';
  return 'bus';
}

function SpeedLines({ y1 = 44, y2 = 54, x = 18 }) {
  return (
    <g stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round" opacity="0.85">
      <line x1={x} y1={y1} x2={x + 12} y2={y1} />
      <line x1={x - 6} y1={y2} x2={x + 8} y2={y2} />
      <line x1={x + 2} y1={y2 + 9} x2={x + 11} y2={y2 + 9} />
    </g>
  );
}

function Wheel({ cx, cy, r = 12, rim = '#22d3ee' }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
      <circle cx={cx} cy={cy} r={r * 0.56} fill={rim} />
      <circle cx={cx} cy={cy} r={r * 0.24} fill="#f8fafc" />
    </g>
  );
}

function VehicleIllustration({ count }) {
  const variant = getVehicleVariant(count);

  return (
    <div className="bms-vehicle-stage" aria-hidden="true">
      <svg
        key={variant}
        className="bms-vehicle-svg"
        viewBox="0 0 220 110"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <ellipse cx="115" cy="96" rx="68" ry="6" fill="rgba(0, 0, 0, 0.45)" />

        {variant === 'bicycle' && (
          <g>
            <SpeedLines x={26} y1={52} y2={64} />
            <circle cx="72" cy="72" r="20" stroke="#06b6d4" strokeWidth="4.5" fill="rgba(34,211,238,0.08)" />
            <circle cx="152" cy="72" r="20" stroke="#06b6d4" strokeWidth="4.5" fill="rgba(34,211,238,0.08)" />
            <circle cx="72" cy="72" r="14" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="3 4" />
            <circle cx="152" cy="72" r="14" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="3 4" />
            {/* Frame */}
            <path
              d="M72 72 L106 72 L129 45 L89 45 Z"
              stroke="#fbbf24"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <line x1="106" y1="72" x2="86" y2="38" stroke="#fbbf24" strokeWidth="4.5" strokeLinecap="round" />
            <line x1="127" y1="40" x2="152" y2="72" stroke="#f59e0b" strokeWidth="4.5" strokeLinecap="round" />
            {/* Saddle */}
            <path d="M75 37 Q88 33 96 38 L80 41 Z" fill="#b45309" />
            {/* Handlebars */}
            <path d="M126 42 L132 30 Q140 27 146 31" stroke="#cbd5e1" strokeWidth="3.5" strokeLinecap="round" />
            {/* Crank */}
            <circle cx="106" cy="72" r="6" fill="#0f172a" stroke="#fbbf24" strokeWidth="2.5" />
            <circle cx="72" cy="72" r="4" fill="#fbbf24" />
            <circle cx="152" cy="72" r="4" fill="#fbbf24" />
          </g>
        )}

        {variant === 'scooter' && (
          <g>
            <SpeedLines x={22} y1={52} y2={62} />
            <Wheel cx={74} cy={78} r={14} rim="#22d3ee" />
            <Wheel cx={150} cy={78} r={14} rim="#22d3ee" />
            {/* Rear yellow fender & body */}
            <path
              d="M52 72 C52 54 78 52 96 60 L108 74 L58 76 Z"
              fill="#fbbf24"
            />
            <path d="M58 64 Q76 58 92 64" stroke="#f59e0b" strokeWidth="2" />
            {/* Floorboard */}
            <path d="M98 76 L132 76 L136 68 L104 68 Z" fill="#06b6d4" />
            {/* Front leg shield */}
            <path
              d="M124 72 C128 52 132 42 138 35 L150 38 C147 50 144 64 142 74 Z"
              fill="#fbbf24"
            />
            <path d="M138 62 C152 60 163 68 164 78 L138 78 Z" fill="#22d3ee" />
            {/* Seat */}
            <path d="M68 54 C74 47 98 47 104 54 L96 58 L70 58 Z" fill="#92400e" />
            {/* Headlamp & handlebars */}
            <path d="M136 35 L133 27 L146 27" stroke="#94a3b8" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="147" cy="31" r="6" fill="#fef08a" stroke="#f59e0b" strokeWidth="2" />
            <path d="M54 66 L50 66" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}

        {variant === 'auto' && (
          <g>
            <SpeedLines x={20} y1={50} y2={60} />
            <Wheel cx={72} cy={79} r={12.5} rim="#94a3b8" />
            <Wheel cx={154} cy={79} r={12.5} rim="#94a3b8" />
            {/* Yellow Canopy */}
            <path
              d="M58 54 L64 26 Q104 20 138 25 L146 46 L112 46 L108 56 Z"
              fill="#fbbf24"
            />
            {/* Interior seat visible */}
            <rect x="67" y="47" width="22" height="10" rx="2" fill="#e11d48" />
            <rect x="65" y="34" width="25" height="14" rx="2" fill="#1e293b" />
            <polygon points="116,29 135,29 142,46 116,46" fill="#bae6fd" />
            {/* Lower black/charcoal chassis */}
            <path
              d="M55 56 L112 56 L124 47 L154 50 C163 52 167 64 166 77 L56 77 Z"
              fill="#334155"
            />
            <path d="M55 56 L112 56 L112 64 L55 64 Z" fill="#f59e0b" />
            {/* Headlight & bumper */}
            <circle cx="163" cy="61" r="5" fill="#fef08a" />
            <path d="M169 57 L179 53 M169 61 L181 61 M169 65 L178 68" stroke="#fde047" strokeWidth="2" strokeLinecap="round" />
            <rect x="148" y="71" width="20" height="5" rx="2.5" fill="#cbd5e1" />
          </g>
        )}

        {variant === 'hatchback' && (
          <g>
            <SpeedLines x={18} y1={50} y2={60} />
            {/* Body base */}
            <path
              d="M54 78 L54 56 C58 46 72 30 90 29 L126 29 C140 29 150 41 156 50 L170 55 C174 58 175 68 173 78 Z"
              fill="#06b6d4"
            />
            {/* Yellow door/side accent */}
            <path
              d="M78 52 L144 52 C148 56 150 66 148 76 L76 76 C74 66 75 56 78 52 Z"
              fill="#fbbf24"
            />
            {/* Windows */}
            <path d="M84 34 L106 34 L106 49 L77 49 Z" fill="#0f172a" opacity="0.85" />
            <path d="M111 34 L126 34 C134 34 140 42 145 49 L111 49 Z" fill="#bae6fd" />
            <circle cx="170" cy="61" r="4" fill="#fef08a" />
            <rect x="52" y="60" width="5" height="7" rx="1.5" fill="#ef4444" />
            <Wheel cx={77} cy={79} r={13} rim="#e2e8f0" />
            <Wheel cx={150} cy={79} r={13} rim="#e2e8f0" />
          </g>
        )}

        {variant === 'sedan' && (
          <g>
            <SpeedLines x={14} y1={52} y2={62} />
            {/* Sedan silhouette */}
            <path
              d="M44 76 L46 58 C48 52 58 50 68 49 L86 31 C92 27 122 27 132 32 L152 49 L174 53 C181 55 184 64 182 76 Z"
              fill="#0284c7"
            />
            {/* Bright yellow lower trim */}
            <rect x="46" y="70" width="134" height="5" rx="2.5" fill="#fbbf24" />
            {/* Cabin windows */}
            <path d="M77 48 L91 34 L111 34 L111 48 Z" fill="#bae6fd" />
            <path d="M116 34 L130 34 L145 48 L116 48 Z" fill="#bae6fd" />
            {/* Trim / lights */}
            <rect x="45" y="56" width="7" height="5" rx="1.5" fill="#f43f5e" />
            <circle cx="178" cy="60" r="4.5" fill="#fef08a" />
            <line x1="94" y1="56" x2="104" y2="56" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="122" y1="56" x2="132" y2="56" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
            <Wheel cx={73} cy={77} r={12.5} rim="#fde047" />
            <Wheel cx={155} cy={77} r={12.5} rim="#fde047" />
          </g>
        )}

        {variant === 'suv' && (
          <g>
            <SpeedLines x={14} y1={50} y2={60} />
            {/* Roof rails */}
            <line x1="68" y1="25" x2="136" y2="25" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
            {/* SUV Coral-Red body */}
            <path
              d="M48 77 L48 48 L61 29 C65 26 70 26 76 26 L134 26 C141 26 147 32 155 47 L175 51 C181 54 183 65 181 77 Z"
              fill="#fb7185"
            />
            {/* Windows */}
            <rect x="57" y="33" width="21" height="14" rx="2" fill="#bae6fd" />
            <rect x="82" y="32" width="25" height="15" rx="2" fill="#bae6fd" />
            <path d="M112 32 L134 32 L147 47 L112 47 Z" fill="#bae6fd" />
            {/* Accent sill */}
            <rect x="50" y="69" width="128" height="4.5" rx="2" fill="#fbbf24" />
            <rect x="47" y="53" width="6" height="8" rx="2" fill="#e11d48" />
            <circle cx="177" cy="59" r="4.5" fill="#fef08a" />
            <Wheel cx={75} cy={78} r={13} rim="#f8fafc" />
            <Wheel cx={153} cy={78} r={13} rim="#f8fafc" />
          </g>
        )}

        {variant === 'van' && (
          <g>
            <SpeedLines x={12} y1={48} y2={58} />
            {/* Roof rack */}
            <rect x="64" y="21" width="84" height="5" rx="2.5" fill="#cbd5e1" />
            <line x1="76" y1="21" x2="76" y2="27" stroke="#94a3b8" strokeWidth="2" />
            <line x1="106" y1="21" x2="106" y2="27" stroke="#94a3b8" strokeWidth="2" />
            <line x1="136" y1="21" x2="136" y2="27" stroke="#94a3b8" strokeWidth="2" />
            {/* Top white band */}
            <path
              d="M52 53 L56 29 C57 26 62 25 68 25 L146 25 C154 25 162 32 167 48 L171 53 Z"
              fill="#f8fafc"
            />
            {/* Windows */}
            <rect x="62" y="31" width="22" height="16" rx="2.5" fill="#38bdf8" />
            <rect x="89" y="31" width="26" height="16" rx="2.5" fill="#38bdf8" />
            <path d="M120 31 L147 31 L160 47 L120 47 Z" fill="#bae6fd" />
            {/* Lower teal van body */}
            <path
              d="M49 77 L50 52 L171 52 L175 64 L173 77 Z"
              fill="#06b6d4"
            />
            {/* Orange pinstripe */}
            <rect x="50" y="54" width="122" height="4" fill="#fb923c" />
            {/* Bumper & Spare */}
            <rect x="44" y="54" width="6" height="14" rx="3" fill="#475569" />
            <circle cx="171" cy="64" r="4" fill="#fef08a" />
            <rect x="167" y="72" width="11" height="4" rx="2" fill="#e2e8f0" />
            <Wheel cx={77} cy={78} r={13} rim="#fde047" />
            <Wheel cx={150} cy={78} r={13} rim="#fde047" />
          </g>
        )}

        {variant === 'bus' && (
          <g>
            <SpeedLines x={10} y1={46} y2={58} />
            {/* Roof AC pods / carrier */}
            <rect x="58" y="19" width="28" height="6" rx="3" fill="#e2e8f0" />
            <rect x="122" y="19" width="32" height="6" rx="3" fill="#e2e8f0" />
            {/* Tall coach bus body */}
            <path
              d="M44 76 L46 28 C47 24 52 23 58 23 L166 23 C172 23 177 28 179 40 L182 76 Z"
              fill="#fb7185"
            />
            {/* Yellow & teal livery bands */}
            <path d="M45 48 L180 48 L181 59 L45 59 Z" fill="#fbbf24" />
            <rect x="44" y="59" width="138" height="10" fill="#14b8a6" />
            <rect x="44" y="69" width="138" height="7" rx="2" fill="#f43f5e" />
            {/* 6 passenger windows + front windshield */}
            <rect x="52" y="29" width="17" height="15" rx="2" fill="#bae6fd" />
            <rect x="73" y="29" width="17" height="15" rx="2" fill="#bae6fd" />
            <rect x="94" y="29" width="17" height="15" rx="2" fill="#bae6fd" />
            <rect x="115" y="29" width="17" height="15" rx="2" fill="#bae6fd" />
            <rect x="136" y="29" width="16" height="15" rx="2" fill="#bae6fd" />
            <path d="M156 29 L172 29 L176 47 L156 47 Z" fill="#e0f2fe" />
            {/* Headlight & bumper */}
            <circle cx="177" cy="64" r="4" fill="#fef08a" />
            <rect x="42" y="60" width="4" height="7" rx="1.5" fill="#fde047" />
            <Wheel cx={74} cy={78} r={12.5} rim="#fde047" />
            <Wheel cx={154} cy={78} r={12.5} rim="#fde047" />
          </g>
        )}
      </svg>
    </div>
  );
}

export default function SeatCountModal({
  isOpen,
  initialCount = 2,
  bestsellerPreferred = false,
  tiers = [],
  onConfirm,
  onClose,
}) {
  const [count, setCount] = useState(initialCount);
  const [preferBestseller, setPreferBestseller] = useState(bestsellerPreferred);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const stripRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setCount(initialCount);
    setPreferBestseller(bestsellerPreferred);
  }, [isOpen, initialCount, bestsellerPreferred]);

  const updateScrollHints = () => {
    const el = stripRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    if (!isOpen) return undefined;
    const id = window.requestAnimationFrame(updateScrollHints);
    window.addEventListener('resize', updateScrollHints);
    return () => {
      window.cancelAnimationFrame(id);
      window.removeEventListener('resize', updateScrollHints);
    };
  }, [isOpen, tiers]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const scrollTiers = (dir) => {
    const el = stripRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 180, behavior: 'smooth' });
  };

  return (
    <div
      className="bms-seatcount-overlay active"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        className="bms-seatcount-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="seat-count-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="bms-seatcount-close"
          aria-label="Close seat count selector"
          onClick={() => onClose?.()}
        >
          ✕
        </button>

        <h2 id="seat-count-modal-title" className="bms-seatcount-heading">
          How many seats?
        </h2>

        <VehicleIllustration count={count} />

        <div className="bms-count-row" role="radiogroup" aria-label="Number of seats">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
            <button
              key={num}
              type="button"
              role="radio"
              aria-checked={count === num}
              className={`bms-count-pill${count === num ? ' active' : ''}`}
              onClick={() => setCount(num)}
            >
              {num}
            </button>
          ))}
        </div>

        <div className="bms-seatcount-divider" />

        <div className="bms-tier-strip-wrap">
          {canScrollLeft && (
            <button
              type="button"
              className="bms-tier-scroll-btn is-left"
              aria-label="Scroll ticket categories left"
              onClick={() => scrollTiers(-1)}
            >
              &#8249;
            </button>
          )}

          <div
            ref={stripRef}
            className="bms-tier-strip"
            onScroll={updateScrollHints}
          >
            {tiers.map((tier) => (
              <div key={tier.type} className="bms-tier-col">
                <div className="bms-tier-name">{tier.shortName}</div>
                <div className="bms-tier-price">₹{tier.price}</div>
                <div className={`bms-tier-status ${tier.statusClass}`}>
                  {tier.statusText}
                </div>
              </div>
            ))}
          </div>

          {(canScrollRight || tiers.length > 3) && (
            <button
              type="button"
              className="bms-tier-scroll-btn is-right"
              aria-label="Scroll ticket categories right"
              onClick={() => scrollTiers(1)}
            >
              &#8250;
            </button>
          )}
        </div>

        <label className="bms-bestseller-bar">
          <input
            type="checkbox"
            className="bms-bestseller-input"
            checked={preferBestseller}
            onChange={(e) => setPreferBestseller(e.target.checked)}
          />
          <span className={`bms-bestseller-box${preferBestseller ? ' is-checked' : ''}`}>
            {preferBestseller ? '✓' : ''}
          </span>
          <span className="bms-bestseller-copy">
            Book the <strong>Bestseller Seats</strong> in this cinema at no extra cost!
          </span>
        </label>

        <div className="bms-seatcount-footer">
          <button
            type="button"
            className="bms-select-seats-cta"
            onClick={() => onConfirm?.(count, preferBestseller)}
          >
            Select Seats
          </button>
        </div>
      </div>
    </div>
  );
}
