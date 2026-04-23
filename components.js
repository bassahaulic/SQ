// Starter component library. Each entry becomes a draggable palette item.
// `icon` is inline SVG (viewBox 0 0 100 100) so the tool works offline.
// Users can replace with any image URL via the inspector.
window.COMPONENT_LIBRARY = [
  {
    id: "head-unit",
    label: "Head Unit",
    w: 160, h: 110,
    icon: `<rect x="8" y="20" width="84" height="60" rx="6" fill="#222" stroke="#111"/>
           <rect x="14" y="26" width="72" height="30" fill="#1e90ff" opacity=".7"/>
           <circle cx="20" cy="70" r="4" fill="#666"/>
           <circle cx="80" cy="70" r="4" fill="#666"/>`
  },
  {
    id: "tablet",
    label: "Tablet / iPad",
    w: 140, h: 180,
    icon: `<rect x="20" y="6" width="60" height="88" rx="6" fill="#111" stroke="#000"/>
           <rect x="24" y="14" width="52" height="68" fill="#87cefa"/>
           <circle cx="50" cy="90" r="2" fill="#666"/>`
  },
  {
    id: "dsp",
    label: "DSP",
    w: 200, h: 100,
    icon: `<rect x="4" y="24" width="92" height="52" rx="4" fill="#1a1a1a" stroke="#000"/>
           <rect x="10" y="34" width="32" height="10" fill="#444"/>
           <rect x="10" y="52" width="80" height="4" fill="#222"/>
           <rect x="50" y="36" width="8" height="4" fill="#888"/>
           <rect x="62" y="36" width="8" height="4" fill="#888"/>
           <rect x="74" y="36" width="8" height="4" fill="#888"/>`
  },
  {
    id: "amp",
    label: "Amplifier",
    w: 210, h: 120,
    icon: `<rect x="4" y="20" width="92" height="60" rx="4" fill="#222" stroke="#000"/>
           <rect x="36" y="36" width="28" height="28" fill="#1e90ff"/>
           <rect x="10" y="36" width="18" height="4" fill="#666"/>
           <rect x="10" y="44" width="18" height="4" fill="#666"/>
           <rect x="72" y="36" width="18" height="4" fill="#666"/>
           <rect x="72" y="44" width="18" height="4" fill="#666"/>`
  },
  {
    id: "amp-mono",
    label: "Mono Amp",
    w: 210, h: 120,
    icon: `<rect x="4" y="20" width="92" height="60" rx="4" fill="#c0c0c0" stroke="#888"/>
           <rect x="36" y="36" width="28" height="28" fill="#1e90ff"/>`
  },
  {
    id: "speaker",
    label: "Speaker",
    w: 140, h: 140,
    icon: `<circle cx="50" cy="50" r="42" fill="#1a1a1a" stroke="#000"/>
           <circle cx="50" cy="50" r="28" fill="#333"/>
           <circle cx="50" cy="50" r="10" fill="#111"/>`
  },
  {
    id: "midbass",
    label: "Mid Bass",
    w: 160, h: 160,
    icon: `<circle cx="50" cy="50" r="46" fill="#111"/>
           <circle cx="50" cy="50" r="34" fill="#2a2a2a"/>
           <circle cx="50" cy="50" r="14" fill="#000"/>
           <circle cx="50" cy="50" r="6" fill="#c93"/>`
  },
  {
    id: "tweeter",
    label: "Tweeter",
    w: 90, h: 90,
    icon: `<circle cx="50" cy="50" r="40" fill="#222"/>
           <circle cx="50" cy="50" r="18" fill="#0a0a0a"/>
           <g fill="#555"><circle cx="50" cy="22" r="3"/><circle cx="50" cy="78" r="3"/><circle cx="22" cy="50" r="3"/><circle cx="78" cy="50" r="3"/></g>`
  },
  {
    id: "sub",
    label: "Subwoofer",
    w: 180, h: 180,
    icon: `<circle cx="50" cy="50" r="46" fill="#0a0a0a"/>
           <circle cx="50" cy="50" r="34" fill="#1a1a1a"/>
           <circle cx="50" cy="50" r="18" fill="#000"/>
           <circle cx="50" cy="50" r="4" fill="#444"/>`
  },
  {
    id: "sub-box",
    label: "Ported Box",
    w: 320, h: 160,
    icon: `<rect x="4" y="10" width="92" height="80" rx="4" fill="#2a2a2a" stroke="#111"/>
           <circle cx="30" cy="50" r="20" fill="#0a0a0a"/>
           <circle cx="30" cy="50" r="10" fill="#222"/>
           <circle cx="70" cy="50" r="20" fill="#0a0a0a"/>
           <circle cx="70" cy="50" r="10" fill="#222"/>`
  },
  {
    id: "battery",
    label: "Battery",
    w: 140, h: 140,
    icon: `<rect x="10" y="26" width="80" height="60" rx="4" fill="#1a1a1a" stroke="#000"/>
           <rect x="22" y="16" width="12" height="12" fill="#c33"/>
           <rect x="66" y="16" width="12" height="12" fill="#333"/>
           <text x="50" y="62" font-size="16" font-weight="bold" fill="#c33" text-anchor="middle">AGM</text>`
  },
  {
    id: "fuse",
    label: "Fuse",
    w: 80, h: 60,
    icon: `<rect x="10" y="30" width="80" height="40" rx="4" fill="#c33" stroke="#600"/>
           <rect x="34" y="42" width="32" height="16" fill="#fff"/>`
  },
  {
    id: "capacitor",
    label: "Power Cell",
    w: 160, h: 140,
    icon: `<rect x="14" y="14" width="72" height="72" rx="6" fill="#111" stroke="#000"/>
           <text x="50" y="46" font-size="14" font-weight="bold" fill="#c33" text-anchor="middle">POWER</text>
           <text x="50" y="66" font-size="18" font-weight="bold" fill="#fff" text-anchor="middle">800</text>`
  },
  {
    id: "ground",
    label: "Ground",
    w: 60, h: 60,
    icon: `<line x1="50" y1="10" x2="50" y2="50" stroke="#000" stroke-width="3"/>
           <line x1="25" y1="54" x2="75" y2="54" stroke="#000" stroke-width="4"/>
           <line x1="32" y1="64" x2="68" y2="64" stroke="#000" stroke-width="3"/>
           <line x1="40" y1="74" x2="60" y2="74" stroke="#000" stroke-width="3"/>`
  },
  {
    id: "vehicle",
    label: "Vehicle",
    w: 260, h: 140,
    icon: `<path d="M10 70 Q15 50 30 45 L40 30 Q50 22 65 22 L80 30 Q88 50 90 60 L90 72 Q90 80 80 80 L75 80 Q72 90 62 90 Q52 90 49 80 L40 80 Q32 90 22 90 Q12 90 10 80 Z"
             fill="#333" stroke="#111"/>
           <rect x="38" y="36" width="35" height="14" fill="#8cf" opacity=".6"/>
           <circle cx="28" cy="80" r="8" fill="#111"/><circle cx="66" cy="80" r="8" fill="#111"/>`
  }
];
