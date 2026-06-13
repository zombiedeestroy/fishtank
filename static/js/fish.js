/* fish.js — draws a cartoon fish as SVG, in one of four body styles,
 * with hats and outfits layered on top.
 *
 * Used by the tank, customize, and settings pages so the preview matches
 * exactly what swims.
 *
 * window.fishSVG(colour, hat, outfit, style)
 *   colour : hex string, e.g. "#ff8c42"
 *   hat    : id from HATS in models.py
 *   outfit : id from OUTFITS in models.py
 *   style  : "chunky" | "sleek" | "pixel" | "classic"  (default "chunky")
 *
 * Every style draws into the same 150x120 viewBox and keeps the head on
 * the RIGHT, so hats (top/right) and outfits (mid-body) line up across
 * styles. The tank flips the whole sprite with CSS when swimming left.
 *
 * To add a hat: add to HATS in models.py + a case in hatSVG().
 * To add an outfit: add to OUTFITS + a case in outfitSVG().
 */

(function () {
  function darken(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    r = Math.max(0, Math.round(r * (1 - a)));
    g = Math.max(0, Math.round(g * (1 - a)));
    b = Math.max(0, Math.round(b * (1 - a)));
    return "#" + ((r << 16) | (g << 8) | b).toString(16).padStart(6, "0");
  }
  function lighten(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    r = Math.min(255, Math.round(r + (255 - r) * a));
    g = Math.min(255, Math.round(g + (255 - g) * a));
    b = Math.min(255, Math.round(b + (255 - b) * a));
    return "#" + ((r << 16) | (g << 8) | b).toString(16).padStart(6, "0");
  }

  let uid = 0;  // unique gradient ids so multiple fish on a page don't clash

  /* =====================================================================
     BODIES — each returns an SVG fragment inside the 150x120 viewBox.
     Approx anchor points shared across styles:
       head/eye area ~ x 104-118, y 56
       hat sits around x 80-110, top y ~ 10-46
       outfit sits mid-body around x 50-95, y 50-95
     ===================================================================== */

  function bodyChunky(c, id) {
    const d = darken(c, .3), dd = darken(c, .5), l = lighten(c, .4);
    return `
      <defs><radialGradient id="g${id}" cx="42%" cy="36%" r="72%">
        <stop offset="0%" stop-color="${l}"/><stop offset="58%" stop-color="${c}"/>
        <stop offset="100%" stop-color="${d}"/></radialGradient></defs>
      <path d="M 40 62 Q 10 38 6 62 Q 10 86 40 62 Z" fill="${d}">
        <animateTransform attributeName="transform" type="rotate"
          values="-7 40 62; 7 40 62; -7 40 62" dur="0.9s" repeatCount="indefinite"/></path>
      <path d="M 56 44 Q 76 18 100 42 Q 82 40 64 52 Z" fill="${d}"/>
      <ellipse cx="80" cy="66" rx="46" ry="34" fill="url(#g${id})"/>
      <path d="M 50 78 Q 80 104 116 80 Q 96 92 50 78 Z" fill="${l}" opacity="0.42"/>
      <path d="M 78 74 Q 64 96 82 98 Q 90 84 86 74 Z" fill="${d}">
        <animateTransform attributeName="transform" type="rotate"
          values="-9 78 76; 9 78 76; -9 78 76" dur="1.1s" repeatCount="indefinite"/></path>
      <ellipse cx="104" cy="76" rx="9" ry="5" fill="#ff7a7a" opacity="0.32"/>
      <circle cx="104" cy="56" r="13" fill="#fff"/>
      <circle cx="107" cy="58" r="7" fill="#1d2030">
        <animate attributeName="r" values="7;7;1;7" keyTimes="0;0.92;0.95;1" dur="4s" repeatCount="indefinite"/></circle>
      <circle cx="110" cy="55" r="2.6" fill="#fff"/>
      <path d="M 112 72 Q 120 78 124 71" stroke="${dd}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  }

  function bodySleek(c, id) {
    const d = darken(c, .3), dd = darken(c, .55), l = lighten(c, .35);
    return `
      <defs><linearGradient id="g${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${l}"/><stop offset="100%" stop-color="${d}"/></linearGradient></defs>
      <path d="M 38 58 L 8 40 Q 20 58 8 58 Q 20 58 8 76 Z" fill="${d}">
        <animateTransform attributeName="transform" type="rotate"
          values="-6 34 58; 6 34 58; -6 34 58" dur="0.85s" repeatCount="indefinite"/></path>
      <path d="M 58 40 Q 88 18 108 40 L 96 50 Q 76 42 60 50 Z" fill="${d}"/>
      <path d="M 36 58 Q 60 30 110 42 Q 134 50 134 58 Q 134 66 110 74 Q 60 86 36 58 Z" fill="url(#g${id})"/>
      <path d="M 96 46 Q 90 58 96 70" stroke="${dd}" stroke-width="2" fill="none" opacity="0.5"/>
      <path d="M 88 60 Q 80 78 96 76 Q 98 66 94 60 Z" fill="${d}" opacity="0.85">
        <animateTransform attributeName="transform" type="rotate"
          values="-7 90 62; 7 90 62; -7 90 62" dur="1.1s" repeatCount="indefinite"/></path>
      <circle cx="116" cy="55" r="8" fill="#fff"/>
      <circle cx="118" cy="56" r="4" fill="#1d2030">
        <animate attributeName="r" values="4;4;0.6;4" keyTimes="0;0.92;0.95;1" dur="4.5s" repeatCount="indefinite"/></circle>
      <circle cx="119.4" cy="54.6" r="1.3" fill="#fff"/>
      <path d="M 128 60 Q 133 62 129 66" stroke="${dd}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  }

  function bodyPixel(c) {
    const d = darken(c, .35), l = lighten(c, .3), dd = darken(c, .6);
    const map = [
      "................",
      ".......BBBB.....",
      ".....BBLLLBBB...",
      "...D.BLLLBBBBB..",
      "..DD.BLLLBBBEEB.",
      ".DDDDBBBBBBBEPB.",
      ".DDDDBBBBBBBEEBM",
      ".DDDDBBBBBBBBBBM",
      "..DD.BLLLBBBBB..",
      "...D.BLLBBBB....",
      ".....BBBB.......",
      "................",
    ];
    const px = 9, ox = 6, oy = 6;
    const col = { B: c, L: l, D: d, E: "#fff", P: "#1d2030", M: dd };
    let cells = "";
    map.forEach((row, y) => [...row].forEach((ch, x) => {
      if (col[ch]) cells += `<rect x="${ox + x * px}" y="${oy + y * px}" width="${px}" height="${px}" fill="${col[ch]}"/>`;
    }));
    // pixel tail flap via a subtle group rock
    return `<g shape-rendering="crispEdges">${cells}</g>`;
  }

  function bodyClassic(c) {
    const d = darken(c, .35), l = lighten(c, .35);
    return `
      <polygon points="40,66 12,44 18,66 12,88 40,66" fill="${d}">
        <animateTransform attributeName="transform" type="rotate"
          values="-6 40 66; 6 40 66; -6 40 66" dur="0.9s" repeatCount="indefinite"/></polygon>
      <path d="M 56 46 Q 68 26 88 42 Q 72 42 62 50 Z" fill="${d}"/>
      <ellipse cx="78" cy="66" rx="40" ry="28" fill="${c}"/>
      <ellipse cx="78" cy="74" rx="32" ry="15" fill="${l}" opacity="0.55"/>
      <path d="M 62 42 Q 56 66 62 90 Q 68 66 62 42 Z" fill="${d}" opacity="0.6"/>
      <path d="M 72 70 Q 62 84 74 88 Q 80 78 78 70 Z" fill="${d}"/>
      <circle cx="100" cy="58" r="7.5" fill="#fff"/><circle cx="102" cy="59" r="3.6" fill="#1d2030"/>
      <circle cx="103.2" cy="57.8" r="1.3" fill="#fff"/>
      <path d="M 110 72 Q 114 75 111 79" stroke="${d}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  }

  const BODIES = { chunky: bodyChunky, sleek: bodySleek, pixel: bodyPixel, classic: bodyClassic };

  /* =====================================================================
     HATS — drawn near the top of the head (around x 80-110).
     ===================================================================== */
  function hatSVG(hat) {
    switch (hat) {
      case "party": return `<polygon points="86,42 116,42 101,6" fill="#f72585"/>
        <polygon points="90,42 112,42 106,19" fill="#ffd23f" opacity="0.85"/><circle cx="101" cy="6" r="5" fill="#4cc9f0"/>`;
      case "top": return `<rect x="80" y="34" width="46" height="8" rx="3" fill="#1d1d2b"/>
        <rect x="89" y="2" width="28" height="34" rx="3" fill="#1d1d2b"/><rect x="89" y="26" width="28" height="7" fill="#b5179e"/>`;
      case "crown": return `<polygon points="83,42 83,18 93,30 103,12 113,30 123,18 123,42"
        fill="#ffd23f" stroke="#d4a017" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="93" cy="38" r="2.5" fill="#f72585"/><circle cx="103" cy="38" r="2.5" fill="#4cc9f0"/><circle cx="113" cy="38" r="2.5" fill="#0ead69"/>`;
      case "viking": return `<path d="M 82 42 A 21 20 0 0 1 124 42 Z" fill="#9aa3ad"/>
        <rect x="82" y="36" width="42" height="7" rx="3" fill="#6c757d"/>
        <path d="M 84 34 Q 70 26 72 8 Q 82 20 89 28 Z" fill="#f3e9d2" stroke="#d8c9a3" stroke-width="1.5"/>
        <path d="M 122 34 Q 136 26 134 8 Q 124 20 117 28 Z" fill="#f3e9d2" stroke="#d8c9a3" stroke-width="1.5"/>`;
      case "wizard": return `<polygon points="84,40 122,40 103,0" fill="#5e2bff"/>
        <ellipse cx="103" cy="40" rx="26" ry="6" fill="#4520b8"/><text x="102" y="26" font-size="11" text-anchor="middle">✨</text>`;
      case "pirate": return `<path d="M 78 40 Q 103 6 128 40 Q 103 30 78 40 Z" fill="#1d1d2b"/>
        <path d="M 78 40 Q 103 26 128 40" stroke="#ffd23f" stroke-width="2.5" fill="none"/><text x="103" y="29" font-size="11" text-anchor="middle" fill="#fff">☠</text>`;
      case "chef": return `<rect x="88" y="24" width="32" height="18" rx="4" fill="#fdfdfd" stroke="#d9d9d9"/>
        <circle cx="92" cy="18" r="9" fill="#fdfdfd" stroke="#d9d9d9"/><circle cx="104" cy="13" r="11" fill="#fdfdfd" stroke="#d9d9d9"/><circle cx="116" cy="18" r="9" fill="#fdfdfd" stroke="#d9d9d9"/>`;
      case "beret": return `<path d="M 80 38 Q 82 18 104 18 Q 128 18 126 36 Q 103 28 80 38 Z" fill="#d62839"/><circle cx="104" cy="16" r="3.5" fill="#9b1c2c"/>`;
      case "roman": return `<path d="M 82 42 A 21 20 0 0 1 124 42 L 118 42 A 15 15 0 0 0 88 42 Z" fill="#d4a017"/>
        <path d="M 82 42 A 21 20 0 0 1 124 42 Z" fill="#e8b923"/><rect x="98" y="-2" width="10" height="42" rx="5" fill="#d62839"/><rect x="86" y="4" width="34" height="8" rx="4" fill="#d62839"/>`;
      case "santa": return `<path d="M 80 40 Q 86 14 110 12 Q 128 11 132 2 L 136 8 Q 130 18 116 20 Q 96 24 88 40 Z" fill="#d62839"/>
        <circle cx="136" cy="5" r="6.5" fill="#fdfdfd"/><path d="M 78 40 Q 103 32 126 40 L 126 46 Q 103 38 78 46 Z" fill="#fdfdfd"/>`;
      case "cowboy": return `<ellipse cx="103" cy="38" rx="29" ry="7" fill="#8a5a2b"/><path d="M 86 38 Q 86 14 103 14 Q 120 14 120 38 Z" fill="#a0692f"/><rect x="86" y="30" width="34" height="5" fill="#5e3a1a"/>`;
      case "snorkel": return `<rect x="96" y="34" width="34" height="16" rx="8" fill="#4cc9f0" opacity="0.85" stroke="#1d7ea8" stroke-width="2"/>
        <path d="M 92 42 Q 80 42 80 26 L 80 10" stroke="#ff8c42" stroke-width="6" fill="none" stroke-linecap="round"/>`;
      case "headphones": return `<path d="M 82 46 Q 82 18 104 18 Q 126 18 126 46" stroke="#1d1d2b" stroke-width="6" fill="none"/>
        <rect x="76" y="42" width="12" height="18" rx="6" fill="#f72585"/><rect x="120" y="42" width="12" height="18" rx="6" fill="#f72585"/>`;
      case "flower": return `<g transform="translate(108,26)"><circle cx="-9" cy="0" r="6" fill="#f72585"/><circle cx="9" cy="0" r="6" fill="#f72585"/>
        <circle cx="0" cy="-9" r="6" fill="#f72585"/><circle cx="0" cy="9" r="6" fill="#f72585"/><circle cx="0" cy="0" r="5" fill="#ffd23f"/></g>`;
      default: return "";
    }
  }

  /* =====================================================================
     OUTFITS — drawn over the mid-body (around x 50-95). cape draws behind.
     ===================================================================== */
  function outfitSVG(outfit, colour, dark) {
    switch (outfit) {
      case "labcoat": return `<path d="M 54 52 Q 48 70 54 92 Q 74 100 90 92 L 90 50 Q 70 44 54 52 Z"
        fill="#fdfdfd" stroke="#d9d9d9" stroke-width="1.5"/><path d="M 90 50 L 80 60 L 90 74 Z" fill="#e8e8e8"/>
        <rect x="60" y="72" width="12" height="10" rx="2" fill="#e8e8e8" stroke="#cfcfcf"/><rect x="63" y="66" width="3" height="9" rx="1.5" fill="#4361ee"/>`;
      case "toga": return `<path d="M 52 58 Q 74 46 96 58 L 90 96 Q 70 100 56 92 Z" fill="#f5f1e6" stroke="#dcd3bd" stroke-width="1.5"/>
        <path d="M 52 58 Q 74 50 96 58" stroke="#d4a017" stroke-width="3" fill="none"/><circle cx="94" cy="57" r="3.5" fill="#d4a017"/>`;
      case "gladiator": return `<path d="M 52 56 Q 76 46 98 56 L 96 88 Q 74 96 54 88 Z" fill="#b87d2e" stroke="#8a5a1d" stroke-width="2"/>
        <path d="M 54 66 L 96 66 M 55 78 L 95 78" stroke="#8a5a1d" stroke-width="2"/><circle cx="64" cy="61" r="2" fill="#ffd23f"/><circle cx="86" cy="61" r="2" fill="#ffd23f"/>`;
      case "cape": return null;
      case "tux": return `<path d="M 92 50 L 92 94 Q 72 100 58 92 L 62 54 Q 78 46 92 50 Z" fill="#1d1d2b"/>
        <path d="M 92 52 L 80 64 L 92 78 Z" fill="#fdfdfd"/><polygon points="92,60 100,56 100,66" fill="#d62839"/>
        <polygon points="92,60 84,56 84,66" fill="#d62839"/><circle cx="92" cy="61" r="2.4" fill="#9b1c2c"/>`;
      case "scarf": return `<path d="M 88 46 Q 100 58 96 72 Q 90 66 86 58" fill="#d62839"/>
        <rect x="82" y="44" width="14" height="34" rx="7" fill="#d62839" transform="rotate(18 89 60)"/>
        <path d="M 84 50 L 96 54 M 82 60 L 94 64 M 81 70 L 92 73" stroke="#9b1c2c" stroke-width="2.4"/>`;
      case "hula": return `<g><path d="M 50 80 Q 52 100 56 108 M 58 84 Q 60 102 62 110 M 66 87 Q 68 104 68 112
        M 74 88 Q 76 104 75 112 M 82 87 Q 84 103 82 110 M 90 84 Q 92 100 90 107"
        stroke="#0ead69" stroke-width="4" fill="none" stroke-linecap="round">
        <animateTransform attributeName="transform" type="skewX" values="-4;4;-4" dur="1.4s" repeatCount="indefinite" additive="sum"/></path>
        <path d="M 48 82 Q 72 74 96 82" stroke="#8a5a2b" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
      case "lifevest": return `<path d="M 54 52 Q 74 42 94 52 L 92 90 Q 74 98 56 90 Z" fill="#ff8c42" stroke="#d96a1f" stroke-width="2"/>
        <path d="M 54 64 L 94 64 M 55 78 L 93 78" stroke="#d96a1f" stroke-width="3"/><rect x="70" y="52" width="8" height="40" fill="#ffd23f" opacity="0.8"/>`;
      case "goldchain": return `<path d="M 90 48 Q 102 60 98 76" stroke="#ffd23f" stroke-width="3.5" fill="none" stroke-dasharray="4 3"/>
        <circle cx="98" cy="78" r="7" fill="#ffd23f" stroke="#d4a017" stroke-width="2"/>
        <text x="98" y="82" font-size="9" text-anchor="middle" fill="#8a5a1d" font-weight="bold">$</text>`;
      default: return "";
    }
  }
  function capeSVG() {
    return `<path d="M 50 52 Q 24 64 16 98 Q 36 90 50 90 Z" fill="#d62839">
      <animateTransform attributeName="transform" type="rotate" values="-4 50 54; 5 50 54; -4 50 54" dur="1.6s" repeatCount="indefinite"/></path>`;
  }

  /* =====================================================================
     SPECIES — alternative body SHAPES. Each returns body SVG in the same
     150x120 viewBox, head on the right, eye ~ (104,56), so hats/outfits/
     accessories still line up. Returns {svg, clipPath} where clipPath is a
     path string used to clip patterns to the body.
     ===================================================================== */
  function bodyPuffer(c, id) {
    const d = darken(c, .3), l = lighten(c, .4), dd = darken(c, .5);
    // round spiky pufferfish
    let spikes = '';
    for (let a = 0; a < 360; a += 30) {
      const rad = a * Math.PI/180, r1 = 40, r2 = 50;
      const x1 = 72 + Math.cos(rad)*r1, y1 = 66 + Math.sin(rad)*r1;
      const x2 = 72 + Math.cos(rad)*r2, y2 = 66 + Math.sin(rad)*r2;
      const px = 72 + Math.cos(rad+0.13)*r1, py = 66 + Math.sin(rad+0.13)*r1;
      spikes += `<polygon points="${x1},${y1} ${x2},${y2} ${px},${py}" fill="${d}"/>`;
    }
    return { clip: 'M 32 66 A 40 40 0 1 1 112 66 A 40 40 0 1 1 32 66 Z', svg: `
      <defs><radialGradient id="g${id}" cx="42%" cy="36%" r="72%"><stop offset="0%" stop-color="${l}"/><stop offset="60%" stop-color="${c}"/><stop offset="100%" stop-color="${d}"/></radialGradient></defs>
      ${spikes}
      <circle cx="72" cy="66" r="40" fill="url(#g${id})"/>
      <path d="M 44 80 Q 72 98 100 80 Q 86 90 44 80 Z" fill="${l}" opacity="0.4"/>
      <circle cx="100" cy="58" r="9" fill="#fff"/><circle cx="103" cy="60" r="4.5" fill="#1d2030"><animate attributeName="r" values="4.5;4.5;0.8;4.5" keyTimes="0;0.92;0.95;1" dur="4s" repeatCount="indefinite"/></circle><circle cx="105" cy="57" r="1.6" fill="#fff"/>
      <path d="M 104 76 Q 110 80 105 84" stroke="${dd}" stroke-width="2.4" fill="none" stroke-linecap="round"/>` };
  }
  function bodyEel(c, id) {
    const d = darken(c, .3), l = lighten(c, .35), dd = darken(c, .55);
    return { clip: 'M 10 66 Q 42 44 78 56 Q 116 70 134 60 Q 116 78 78 74 Q 42 88 10 66 Z', svg: `
      <defs><linearGradient id="g${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${l}"/><stop offset="100%" stop-color="${d}"/></linearGradient></defs>
      <path d="M 6 66 Q 40 38 78 54 Q 120 70 138 58 L 138 66 Q 120 84 78 78 Q 40 94 6 66 Z" fill="url(#g${id})">
        <animate attributeName="d" values="M 6 66 Q 40 38 78 54 Q 120 70 138 58 L 138 66 Q 120 84 78 78 Q 40 94 6 66 Z;
          M 6 66 Q 40 90 78 72 Q 120 56 138 70 L 138 62 Q 120 48 78 60 Q 40 44 6 66 Z;
          M 6 66 Q 40 38 78 54 Q 120 70 138 58 L 138 66 Q 120 84 78 78 Q 40 94 6 66 Z" dur="2.6s" repeatCount="indefinite"/></path>
      <circle cx="126" cy="60" r="6" fill="#fff"/><circle cx="128" cy="61" r="3" fill="#1d2030"/><circle cx="129" cy="59.5" r="1" fill="#fff"/>
      <path d="M 134 66 Q 138 68 135 71" stroke="${dd}" stroke-width="2" fill="none" stroke-linecap="round"/>` };
  }
  function bodySeahorse(c, id) {
    const d = darken(c, .3), l = lighten(c, .4), dd = darken(c, .55);
    return { clip: 'M 70 16 Q 96 18 92 48 Q 88 76 70 84 Q 58 104 78 110 Q 60 112 54 98 Q 50 78 66 70 Q 74 50 64 36 Q 60 18 70 16 Z', svg: `
      <defs><linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${l}"/><stop offset="100%" stop-color="${d}"/></linearGradient></defs>
      <path d="M 64 70 Q 50 78 56 96 Q 60 110 76 106 Q 64 104 62 94 Q 60 82 70 78 Z" fill="${d}">
        <animateTransform attributeName="transform" type="rotate" values="-5 64 80; 6 64 80; -5 64 80" dur="1.8s" repeatCount="indefinite"/></path>
      <path d="M 70 16 Q 98 18 92 50 Q 88 74 68 80 Q 80 60 72 44 Q 68 24 70 16 Z" fill="url(#g${id})"/>
      <path d="M 88 22 Q 100 18 96 30 Q 92 30 88 30 Z" fill="${d}"/>
      <path d="M 70 18 Q 84 16 90 26" stroke="${d}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M 92 34 Q 100 38 96 46 M 90 48 Q 98 52 94 60" stroke="${d}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="82" cy="30" r="5.5" fill="#fff"/><circle cx="84" cy="31" r="2.8" fill="#1d2030"/><circle cx="85" cy="29.8" r="1" fill="#fff"/>` };
  }
  function bodyShark(c, id) {
    const d = darken(c, .32), l = lighten(c, .3), dd = darken(c, .55);
    const belly = lighten(c, .55);
    return { clip: 'M 30 64 Q 64 34 118 50 Q 138 54 138 64 Q 138 74 118 80 Q 64 96 30 64 Z', svg: `
      <defs><linearGradient id="g${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${l}"/><stop offset="60%" stop-color="${c}"/><stop offset="100%" stop-color="${d}"/></linearGradient></defs>
      <path d="M 34 64 L 6 42 Q 16 64 6 64 Q 16 64 4 86 Z" fill="${d}">
        <animateTransform attributeName="transform" type="rotate" values="-7 32 64; 7 32 64; -7 32 64" dur="0.8s" repeatCount="indefinite"/></path>
      <path d="M 70 40 L 96 14 L 100 44 Z" fill="${d}"/>
      <path d="M 30 64 Q 64 32 118 48 Q 138 52 138 64 Q 138 76 118 82 Q 64 96 30 64 Z" fill="url(#g${id})"/>
      <path d="M 40 72 Q 80 92 124 74 Q 90 84 40 72 Z" fill="${belly}" opacity="0.75"/>
      <path d="M 70 78 Q 64 92 78 92 Q 80 84 80 78 Z" fill="${d}"/>
      <circle cx="116" cy="58" r="6" fill="#fff"/><circle cx="118" cy="59" r="3" fill="#1d2030"/><circle cx="119" cy="57.5" r="1" fill="#fff"/>
      <path d="M 126 68 L 136 66 L 132 71 L 138 70" stroke="${dd}" stroke-width="1.6" fill="none"/>
      <path d="M 96 62 Q 92 66 96 70 M 102 62 Q 98 66 102 70" stroke="${dd}" stroke-width="1.5" fill="none" opacity="0.5"/>` };
  }
  const SPECIES_BODIES = { puffer: bodyPuffer, eel: bodyEel, seahorse: bodySeahorse, shark: bodyShark };

  /* =====================================================================
     PATTERNS — overlaid on the body, clipped to its shape, using colour2.
     ===================================================================== */
  function patternSVG(pattern, colour2, clipId, fadeId) {
    if (!pattern || pattern === "none") return "";
    const clip = clipId ? ` clip-path="url(#${clipId})"` : "";
    switch (pattern) {
      case "stripes": {
        let s = '';
        for (let x = 20; x < 130; x += 16) s += `<rect x="${x}" y="20" width="7" height="92" fill="${colour2}" opacity="0.55"/>`;
        return `<g${clip}>${s}</g>`;
      }
      case "spots": {
        const pts = [[58,54],[78,72],[96,52],[64,80],[86,86],[48,68],[72,58]];
        return `<g${clip}>${pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${5+(i%3)}" fill="${colour2}" opacity="0.6"/>`).join('')}</g>`;
      }
      case "belly":
        return `<g${clip}><path d="M 20 80 Q 72 116 130 80 L 130 120 L 20 120 Z" fill="${colour2}" opacity="0.7"/></g>`;
      case "fade":
        return `<g${clip}><rect x="0" y="0" width="150" height="120" fill="${colour2}" opacity="0.5" mask="url(#fadeclip${fadeId})"/></g>`;
      default: return "";
    }
  }

  /* =====================================================================
     ACCESSORIES — stack on top of everything, near the face (eye ~104,56).
     ===================================================================== */
  function accessorySVG(acc) {
    switch (acc) {
      case "glasses": return `<circle cx="100" cy="56" r="10" fill="none" stroke="#1d2030" stroke-width="2.2"/>
        <circle cx="120" cy="55" r="9" fill="none" stroke="#1d2030" stroke-width="2.2"/><path d="M 110 55 L 111 55" stroke="#1d2030" stroke-width="2.2"/><path d="M 90 56 L 84 54" stroke="#1d2030" stroke-width="2.2"/>`;
      case "shades": return `<path d="M 88 50 Q 100 48 110 51 Q 112 62 100 64 Q 90 62 88 52 Z" fill="#1d2030"/>
        <path d="M 112 50 Q 124 48 132 52 Q 132 62 122 64 Q 113 62 112 52 Z" fill="#1d2030"/><path d="M 110 51 L 112 51" stroke="#1d2030" stroke-width="3"/><path d="M 88 51 L 82 49" stroke="#1d2030" stroke-width="3"/>`;
      case "monocle": return `<circle cx="104" cy="57" r="11" fill="rgba(255,255,255,0.2)" stroke="#d4a017" stroke-width="2.5"/>
        <path d="M 104 68 Q 100 84 110 92" stroke="#d4a017" stroke-width="1.5" fill="none"/>`;
      case "bowtie": return `<g transform="translate(72,96)"><polygon points="0,0 -14,-9 -14,9" fill="#d62839"/><polygon points="0,0 14,-9 14,9" fill="#d62839"/><circle cx="0" cy="0" r="4" fill="#9b1c2c"/></g>`;
      case "mustache": return `<path d="M 104 80 Q 110 74 116 80 Q 110 84 104 80 Z M 104 80 Q 98 74 92 80 Q 98 84 104 80 Z" fill="#3d2b1f"/>`;
      case "pipe": return `<path d="M 116 78 Q 132 78 132 66" stroke="#5e4326" stroke-width="4" fill="none" stroke-linecap="round"/>
        <ellipse cx="132" cy="62" rx="6" ry="4" fill="#7a5a2e"/>
        <circle cx="138" cy="52" r="4" fill="rgba(255,255,255,0.5)" stroke="rgba(255,255,255,0.7)"><animate attributeName="cy" values="52;36" dur="2s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.8;0" dur="2s" repeatCount="indefinite"/></circle>`;
      case "earring": return `<circle cx="90" cy="72" r="4" fill="none" stroke="#ffd23f" stroke-width="2"/><circle cx="90" cy="78" r="2.5" fill="#ffd23f"/>`;
      default: return "";
    }
  }

  /* Per-species anchors. hat = translate+scale for the hat group so it sits
     on the head; acc = translate+scale for accessories near the eye; the
     standard fish (eye ~104,56, head-top ~x100) is the identity baseline. */
  const ANCHORS = {
    fish:     { hat: "", acc: "", outfit: "" },
    puffer:   { hat: "translate(-2,-4)", acc: "", outfit: "" },
    eel:      { hat: "translate(22,30) scale(0.6)", acc: "translate(20,20) scale(0.62)", outfit: "hide" },
    seahorse: { hat: "translate(-22,-8) scale(0.7)", acc: "translate(-22,-26) scale(0.72)", outfit: "hide" },
    shark:    { hat: "translate(8,8) scale(0.92)", acc: "translate(10,2)", outfit: "hide" },
  };

  function wrap(transform, inner) {
    if (!inner) return "";
    return transform ? `<g transform="${transform}">${inner}</g>` : inner;
  }

  /* =====================================================================
     COMPOSE  — fishSVG(opts) where opts has colour, colour2, style,
     species, pattern, hat, outfit, accessory.
     Back-compat: fishSVG(colour, hat, outfit, style) still works.
     ===================================================================== */
  window.fishSVG = function (a, b, c2, d2) {
    let o;
    if (typeof a === "object" && a !== null) o = a;
    else o = { colour: a, hat: b, outfit: c2, style: d2 };

    const colour = o.colour || "#ff8c42";
    const colour2 = o.colour2 || "#ffffff";
    const style = BODIES[o.style] ? o.style : "chunky";
    const species = o.species || "fish";
    const pattern = o.pattern || "none";
    const hat = o.hat || "none";
    const outfit = o.outfit || "none";
    const accessory = o.accessory || "none";
    const anchor = ANCHORS[species] || ANCHORS.fish;

    const id = "f" + (uid++);
    const dark = darken(colour, .35);

    // body + clip for pattern
    let bodySvg, clipPath = null;
    if (SPECIES_BODIES[species]) { const r = SPECIES_BODIES[species](colour, id); bodySvg = r.svg; clipPath = r.clip; }
    else bodySvg = BODIES[style](colour, id);

    // Outfits are drawn for the standard fish body; on the long/odd species
    // they'd float in space, so we hide them there (anchor.outfit === "hide").
    const showOutfit = anchor.outfit !== "hide" && outfit !== "none";
    const behind = (showOutfit && outfit === "cape") ? capeSVG() : "";
    const front = (showOutfit && outfit !== "cape") ? (outfitSVG(outfit, colour, dark) || "") : "";

    let patternLayer = "", defs = "";
    if (pattern !== "none") {
      const cp = clipPath
        ? clipPath
        : (style === "classic"
            ? "M 38 66 a 40 28 0 1 0 80 0 a 40 28 0 1 0 -80 0"
            : (style === "sleek"
                ? "M 36 58 Q 60 30 110 42 Q 134 50 134 58 Q 134 66 110 74 Q 60 86 36 58 Z"
                : "M 34 66 a 46 34 0 1 0 92 0 a 46 34 0 1 0 -92 0"));
      defs = `<clipPath id="clip${id}"><path d="${cp}"/></clipPath>`;
      if (pattern === "fade") {
        defs += `<linearGradient id="fadeg${id}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#fff"/><stop offset="55%" stop-color="#fff"/><stop offset="100%" stop-color="#000"/></linearGradient>
          <mask id="fadeclip${id}"><rect x="0" y="0" width="150" height="120" fill="url(#fadeg${id})"/></mask>`;
      }
      patternLayer = patternSVG(pattern, colour2, "clip" + id, id);
    }

    const cls = (style === "pixel" && species === "fish") ? "fish-art pixel" : "fish-art";
    return `<svg viewBox="0 0 150 120" xmlns="http://www.w3.org/2000/svg" class="${cls}">
      <defs>${defs}</defs>
      ${behind}${bodySvg}${patternLayer}${front}${wrap(anchor.hat, hatSVG(hat))}${wrap(anchor.acc, accessorySVG(accessory))}</svg>`;
  };
})();
