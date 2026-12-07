// Cartoon head-and-shoulders avatar for a mentor without a photo, in the same flat style as
// the site's illustrations. The look (skin tone, hair, glasses, shirt, background) is picked
// from the seed, so the same mentor always gets the same avatar.

const SKINS = ["#E2A877", "#C98B5E", "#A96C46"];
const SKIN_SHADES = ["#C98E60", "#AE7248", "#8E5735"];
const SHIRTS = ["#DA291C", "#1F9A96", "#22386B", "#F5B82E", "#7B4E9E", "#3E9B5F"];
const BACKGROUNDS = ["#FCE4E0", "#E4F2F9", "#FFF3DC", "#ECEEFB", "#E6F2EA"];
const HAIR = "#2A1B12";
const MOUTH = "#8B2E22";

// Head geometry in a 100×100 box.
const CX = 50;
const CY = 44;
const R = 19;

/** FNV-1a: a small, stable string hash. */
function hash(text: string): number {
  let h = 2166136261;
  for (const ch of text) {
    h ^= ch.codePointAt(0) ?? 0;
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Point relative to the head centre, in head radii. */
function pt(dx: number, dy: number): string {
  return `${(CX + dx * R).toFixed(1)},${(CY + dy * R).toFixed(1)}`;
}

const HAIR_BACK = {
  bob: `M${pt(-1.12, 0)} C${pt(-1.22, -1.42)} ${pt(1.22, -1.42)} ${pt(1.12, 0)} L${pt(1.1, 0.82)} Q${pt(0.9, 1.02)} ${pt(0.66, 0.78)} L${pt(-0.66, 0.78)} Q${pt(-0.9, 1.02)} ${pt(-1.1, 0.82)} Z`,
  long: `M${pt(-1.12, 0)} C${pt(-1.22, -1.42)} ${pt(1.22, -1.42)} ${pt(1.12, 0)} L${pt(1.16, 1.5)} Q${pt(0.9, 1.7)} ${pt(0.62, 1.4)} L${pt(-0.62, 1.4)} Q${pt(-0.9, 1.7)} ${pt(-1.16, 1.5)} Z`,
  bun: `M${pt(-1.08, 0)} C${pt(-1.18, -1.4)} ${pt(1.18, -1.4)} ${pt(1.08, 0)} L${pt(1.02, 0.55)} L${pt(-1.02, 0.55)} Z`,
};

const FRINGE = `M${pt(-1.04, -0.02)} C${pt(-1.1, -1.36)} ${pt(1.1, -1.36)} ${pt(1.04, -0.02)} Q${pt(0.78, -0.46)} ${pt(0.36, -0.44)} Q${pt(0.08, -0.64)} ${pt(-0.22, -0.44)} Q${pt(-0.72, -0.52)} ${pt(-1.04, -0.02)} Z`;
const SHORT = `M${pt(-1.04, -0.08)} C${pt(-1.1, -1.38)} ${pt(1.1, -1.38)} ${pt(1.04, -0.08)} L${pt(0.93, -0.24)} Q${pt(0.62, -0.66)} ${pt(0.26, -0.52)} Q${pt(0, -0.74)} ${pt(-0.3, -0.54)} Q${pt(-0.7, -0.64)} ${pt(-0.93, -0.24)} Z`;

const STYLES = ["short", "bob", "bun", "long", "short", "bob"] as const;

export default function MentorAvatar({ seed, className = "" }: { seed: string; className?: string }) {
  const h = hash(seed.trim().toLowerCase() || "mentor");
  const skinIndex = (h >>> 3) % SKINS.length;
  const skin = SKINS[skinIndex];
  const shade = SKIN_SHADES[skinIndex];
  const style = STYLES[(h >>> 7) % STYLES.length];
  const glasses = ((h >>> 11) & 3) === 0;
  const shirt = SHIRTS[(h >>> 13) % SHIRTS.length];
  const background = BACKGROUNDS[(h >>> 17) % BACKGROUNDS.length];
  const eyeY = CY + R * 0.06;
  const eyeX = R * 0.36;

  return (
    <svg viewBox="12 12 76 76" className={className} aria-hidden focusable="false">
      <rect width="100" height="100" fill={background} />
      {style !== "short" && <path d={HAIR_BACK[style]} fill={HAIR} />}
      {style === "bun" && <circle cx={CX} cy={CY - R * 1.2} r={R * 0.42} fill={HAIR} />}
      {/* Neck, then shoulders and collar over it */}
      <rect x="44" y="56" width="12" height="17" rx="3" fill={shade} />
      <path d="M14,100 C14,80 30,70 50,70 C70,70 86,80 86,100 Z" fill={shirt} />
      <path d="M42,71 L50,80 L58,71" fill="none" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="2.5" strokeLinejoin="round" />
      {/* Head */}
      <circle cx={CX - R * 0.97} cy={CY + R * 0.08} r={R * 0.2} fill={shade} />
      <circle cx={CX + R * 0.97} cy={CY + R * 0.08} r={R * 0.2} fill={shade} />
      <circle cx={CX} cy={CY} r={R} fill={skin} />
      <path d={style === "short" ? SHORT : FRINGE} fill={HAIR} />
      {/* Face */}
      {[-1, 1].map((side) => (
        <g key={side}>
          <ellipse cx={CX + side * eyeX} cy={eyeY} rx={R * 0.1} ry={R * 0.13} fill={HAIR} />
          <circle cx={CX + side * eyeX - R * 0.03} cy={eyeY - R * 0.05} r={R * 0.035} fill="#FFFFFF" />
          <path
            d={`M${CX + side * eyeX - R * 0.13},${eyeY - R * 0.3} Q${CX + side * eyeX},${eyeY - R * 0.38} ${CX + side * eyeX + R * 0.13},${eyeY - R * 0.3}`}
            fill="none"
            stroke={HAIR}
            strokeWidth={R * 0.06}
            strokeLinecap="round"
          />
          <circle cx={CX + side * R * 0.58} cy={CY + R * 0.34} r={R * 0.15} fill="#F08A7E" opacity="0.45" />
          {glasses && (
            <circle cx={CX + side * eyeX} cy={eyeY} r={R * 0.24} fill="none" stroke={HAIR} strokeWidth="1.3" />
          )}
        </g>
      ))}
      {glasses && <path d={`M${CX - eyeX + R * 0.24},${eyeY} L${CX + eyeX - R * 0.24},${eyeY}`} stroke={HAIR} strokeWidth="1.3" />}
      <path
        d={`M${CX - R * 0.24},${CY + R * 0.44} Q${CX},${CY + R * 0.64} ${CX + R * 0.24},${CY + R * 0.44}`}
        fill="none"
        stroke={MOUTH}
        strokeWidth={R * 0.075}
        strokeLinecap="round"
      />
    </svg>
  );
}
