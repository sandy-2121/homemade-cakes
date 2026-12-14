import { useId } from "react";

/**
 * Simple cartoon face drawn in SVG — no image files needed.
 * Mix and match: hair ("short" | "side" | "long" | "bun" | "curly" | "buzz"),
 * hairColor, skin, shirt, bg, and extras: glasses, beard, mustache, bindi, earrings.
 */
const INK = "#2b1a14";

export default function CartoonAvatar({
  skin = "#C98B5E",
  hair = "short",
  hairColor = "#1f1410",
  shirt = "#4F7CFF",
  bg = "#FFD166",
  glasses = false,
  beard = false,
  mustache = false,
  bindi = false,
  earrings = false,
  size = 88,
  title,
}) {
  const sw = 2.6; // outline width
  const clip = `av-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={title} className="block">
      <defs>
        <clipPath id={clip}>
          <circle cx="50" cy="50" r="47" />
        </clipPath>
      </defs>
      <circle cx="50" cy="50" r="47" fill={bg} />
      <g clipPath={`url(#${clip})`} stroke={INK} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round">
        {/* hair behind the head (long styles) */}
        {hair === "long" && <path d="M24 44 C22 20 78 20 76 44 L80 92 L20 92 Z" fill={hairColor} />}
        {hair === "curly" && (
          <g fill={hairColor}>
            {[[28, 40], [26, 54], [30, 66], [72, 40], [74, 54], [70, 66]].map(([x, y]) => (
              <circle key={`${x}${y}`} cx={x} cy={y} r="9" />
            ))}
          </g>
        )}

        {/* shoulders + neck */}
        <path d="M14 104 C16 80 30 74 50 74 C70 74 84 80 86 104 Z" fill={shirt} />
        <path d="M42 64 L42 76 C46 80 54 80 58 76 L58 64 Z" fill={skin} />

        {/* ears + earrings */}
        <ellipse cx="29" cy="50" rx="5" ry="7" fill={skin} />
        <ellipse cx="71" cy="50" rx="5" ry="7" fill={skin} />
        {earrings && (
          <g fill="#F4C542">
            <circle cx="28" cy="60" r="2.8" />
            <circle cx="72" cy="60" r="2.8" />
          </g>
        )}

        {/* face */}
        <ellipse cx="50" cy="48" rx="21" ry="24" fill={skin} />

        {/* beard */}
        {beard && <path d="M30 50 C31 70 41 74 50 74 C59 74 69 70 70 50 C66 60 60 62 50 62 C40 62 34 60 30 50 Z" fill={hairColor} />}

        {/* hair on top */}
        {hair === "short" && <path d="M28 44 C26 22 74 20 72 44 C66 34 58 30 50 31 C42 30 34 34 28 44 Z" fill={hairColor} />}
        {hair === "side" && <path d="M28 46 C24 20 76 18 72 44 C64 30 46 26 36 36 C33 39 30 42 28 46 Z" fill={hairColor} />}
        {hair === "buzz" && <path d="M30 40 C32 24 68 24 70 40 C62 33 38 33 30 40 Z" fill={hairColor} />}
        {(hair === "long" || hair === "bun") && (
          <path d="M28 46 C26 22 74 22 72 46 C70 36 60 30 50 32 C40 30 30 36 28 46 Z" fill={hairColor} />
        )}
        {hair === "bun" && <circle cx="50" cy="20" r="9" fill={hairColor} />}
        {hair === "curly" && (
          <g fill={hairColor}>
            {[[34, 30], [44, 25], [56, 25], [66, 30], [30, 40], [70, 40]].map(([x, y]) => (
              <circle key={`${x}${y}`} cx={x} cy={y} r="9" />
            ))}
          </g>
        )}

        {/* eyebrows */}
        <path d="M37 41 Q41 38 45 41" fill="none" />
        <path d="M55 41 Q59 38 63 41" fill="none" />

        {/* eyes */}
        <g fill={INK} stroke="none">
          <ellipse cx="41" cy="48" rx="2.6" ry="3.4" />
          <ellipse cx="59" cy="48" rx="2.6" ry="3.4" />
          <circle cx="42" cy="46.8" r="0.9" fill="#fff" />
          <circle cx="60" cy="46.8" r="0.9" fill="#fff" />
        </g>

        {/* glasses */}
        {glasses && (
          <g fill="rgba(255,255,255,.25)">
            <circle cx="41" cy="48" r="7" />
            <circle cx="59" cy="48" r="7" />
            <path d="M48 48 L52 48" fill="none" />
          </g>
        )}

        {/* bindi */}
        {bindi && <circle cx="50" cy="38" r="1.9" fill="#D7263D" stroke="none" />}

        {/* cheeks */}
        <g fill="#FF8FA3" opacity=".55" stroke="none">
          <ellipse cx="35" cy="56" rx="4" ry="2.6" />
          <ellipse cx="65" cy="56" rx="4" ry="2.6" />
        </g>

        {/* nose + mustache + smile */}
        <path d="M50 50 Q48 55 51 56" fill="none" strokeWidth="2" />
        {mustache && <path d="M42 60 Q46 57 50 59 Q54 57 58 60 Q54 62 50 60.5 Q46 62 42 60 Z" fill={hairColor} />}
        <path d="M42 62 Q50 70 58 62" fill="#fff" />
      </g>
      <circle cx="50" cy="50" r="47" fill="none" stroke={INK} strokeWidth="3" />
    </svg>
  );
}
