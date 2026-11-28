interface ArtProps {
  art: string
  className?: string
}

/**
 * Renders a picture at the size of its container:
 * - an emoji;
 * - `txt:` words in the reading font;
 * - `scene:<a>|<b>`: a person (or people) and what goes with them, like the book's lesson pictures;
 * - `many:<emoji>`: a group of the same thing (a plural);
 * - `shape:<kind>` and `face:<kind>`: a drawn circle, oval, square, rectangle or triangle, plain
 *   or with a smiling face (as on page 211).
 */
export function Art({ art, className = '' }: ArtProps) {
  if (art.startsWith('txt:')) {
    return (
      <span className={`art art-text ${className}`} aria-hidden="true" dir="rtl">
        {art.slice(4)}
      </span>
    )
  }

  if (art.startsWith('scene:')) {
    const [main, prop] = art.slice(6).split('|')
    return (
      <span className={`art art-scene ${className}`} aria-hidden="true">
        <span className="scene-main">{main}</span>
        {prop ? <span className="scene-prop">{prop}</span> : null}
      </span>
    )
  }

  if (art.startsWith('many:')) {
    const item = art.slice(5)
    return (
      <span className={`art art-many ${className}`} aria-hidden="true">
        {[0, 1, 2, 3].map((n) => (
          <span key={n} className={`many-${n + 1}`}>
            {item}
          </span>
        ))}
      </span>
    )
  }

  if (art.startsWith('shape:') || art.startsWith('face:')) {
    const face = art.startsWith('face:')
    const kind = art.slice(art.indexOf(':') + 1) as ShapeName
    return <ShapeArt kind={kind} face={face} className={className} />
  }

  return (
    <span className={`art art-emoji ${className}`} aria-hidden="true">
      {art}
    </span>
  )
}

type ShapeName = 'circle' | 'oval' | 'square' | 'rectangle' | 'triangle'

/** Each shape inside a 100 × 100 box; the face sits where the shape is widest. */
const OUTLINES: Record<ShapeName, { path: string; face: [number, number] }> = {
  circle: { path: 'M50 8 A42 42 0 1 1 49.9 8 Z', face: [50, 52] },
  oval: { path: 'M50 4 C 74 4, 80 26, 80 50 C 80 74, 74 96, 50 96 C 26 96, 20 74, 20 50 C 20 26, 26 4, 50 4 Z', face: [50, 52] },
  square: { path: 'M12 12 H88 V88 H12 Z', face: [50, 52] },
  rectangle: { path: 'M4 26 H96 V74 H4 Z', face: [50, 52] },
  triangle: { path: 'M50 8 L94 88 H6 Z', face: [50, 64] },
}

function ShapeArt({ kind, face, className }: { kind: ShapeName; face: boolean; className: string }) {
  const outline = OUTLINES[kind] ?? OUTLINES.circle
  const [x, y] = outline.face
  return (
    <span className={`art art-shape shape-${kind} ${face ? 'is-face' : ''} ${className}`} aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
        <path className="shape-body" d={outline.path} />
        {face ? (
          <g className="shape-face">
            <circle cx={x - 12} cy={y - 8} r="5.5" />
            <circle cx={x + 12} cy={y - 8} r="5.5" />
            <path d={`M${x - 15} ${y + 5} Q ${x} ${y + 20}, ${x + 15} ${y + 5}`} />
          </g>
        ) : null}
      </svg>
    </span>
  )
}
