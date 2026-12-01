import React from 'react';

interface PtuLogoProps {
  className?: string;
  size?: number;
}

export const PTU_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240" width="200" height="240">
  <defs>
    <linearGradient id="ptuSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#a7dce6" />
      <stop offset="65%" stop-color="#eaf7fa" />
      <stop offset="100%" stop-color="#ffffff" />
    </linearGradient>
    <clipPath id="ptuInnerClip">
      <path d="M 32 45 Q 100 22 168 45 L 168 138 Q 168 184 100 210 Q 32 184 32 138 Z" />
    </clipPath>
    <pattern id="ptuWaves" x="0" y="0" width="20" height="14" patternUnits="userSpaceOnUse">
      <rect width="20" height="14" fill="#2c899b" />
      <circle cx="10" cy="14" r="9" fill="none" stroke="#e4f5f8" stroke-width="1.3" />
      <circle cx="10" cy="14" r="5.5" fill="none" stroke="#e4f5f8" stroke-width="1.2" />
      <circle cx="0" cy="7" r="9" fill="none" stroke="#e4f5f8" stroke-width="1.3" />
      <circle cx="20" cy="7" r="9" fill="none" stroke="#e4f5f8" stroke-width="1.3" />
    </pattern>
  </defs>

  <!-- Outer White Shield -->
  <path
    d="M 14 26 Q 100 -4 186 26 L 186 144 Q 186 202 100 232 Q 14 202 14 144 Z"
    fill="#ffffff"
    stroke="#1e1e1e"
    stroke-width="2"
  />

  <!-- Inner Shield Sky & Content -->
  <g clip-path="url(#ptuInnerClip)">
    <rect x="28" y="20" width="144" height="195" fill="url(#ptuSky)" />

    <!-- Water waves bottom -->
    <rect x="28" y="155" width="144" height="62" fill="url(#ptuWaves)" />

    <!-- Sun rays -->
    <g stroke="#dd5a36" stroke-width="2.2" stroke-linecap="round">
      <line x1="100" y1="90" x2="100" y2="34" />
      <line x1="100" y1="90" x2="124" y2="38" />
      <line x1="100" y1="90" x2="146" y2="52" />
      <line x1="100" y1="90" x2="162" y2="70" />
      <line x1="100" y1="90" x2="166" y2="92" />
      <line x1="100" y1="90" x2="156" y2="115" />
      <line x1="100" y1="90" x2="138" y2="134" />
      <line x1="100" y1="90" x2="100" y2="140" />
      <line x1="100" y1="90" x2="62" y2="134" />
      <line x1="100" y1="90" x2="44" y2="115" />
      <line x1="100" y1="90" x2="34" y2="92" />
      <line x1="100" y1="90" x2="38" y2="70" />
      <line x1="100" y1="90" x2="54" y2="52" />
      <line x1="100" y1="90" x2="76" y2="38" />
    </g>

    <!-- Orange Sun Disc -->
    <circle cx="100" cy="92" r="28" fill="#dd5a36" />

    <!-- Open Book -->
    <path d="M 73 79 Q 86 76 100 84 Q 114 76 127 79 L 129 109 Q 114 106 100 112 Q 86 106 71 109 Z" fill="#1b1b1b" />
    <path d="M 76 80 Q 88 78 99 85 L 99 107 Q 88 103 75 106 Z" fill="#ffffff" />
    <path d="M 124 80 Q 112 78 101 85 L 101 107 Q 112 103 125 106 Z" fill="#ffffff" />
    <!-- Book Lines -->
    <g stroke="#555" stroke-width="1.1">
      <line x1="80" y1="86" x2="95" y2="88" />
      <line x1="80" y1="91" x2="95" y2="93" />
      <line x1="80" y1="96" x2="95" y2="98" />
      <line x1="80" y1="101" x2="95" y2="103" />
      <line x1="120" y1="86" x2="105" y2="88" />
      <line x1="120" y1="91" x2="105" y2="93" />
      <line x1="120" y1="96" x2="105" y2="98" />
      <line x1="120" y1="101" x2="105" y2="103" />
    </g>

    <!-- Gear + Yellow Lightbulb + Atom -->
    <g transform="translate(100, 72)">
      <circle cx="0" cy="0" r="14" fill="#6b7176" stroke="#ffffff" stroke-width="1" />
      <rect x="-3" y="-18" width="6" height="5" rx="1" fill="#6b7176" />
      <rect x="-3" y="13" width="6" height="5" rx="1" fill="#6b7176" />
      <rect x="-18" y="-3" width="5" height="6" rx="1" fill="#6b7176" />
      <rect x="13" y="-3" width="5" height="6" rx="1" fill="#6b7176" />
      <rect x="-3" y="-18" width="6" height="5" rx="1" fill="#6b7176" transform="rotate(45)" />
      <rect x="-3" y="-18" width="6" height="5" rx="1" fill="#6b7176" transform="rotate(135)" />
      <rect x="-3" y="-18" width="6" height="5" rx="1" fill="#6b7176" transform="rotate(225)" />
      <rect x="-3" y="-18" width="6" height="5" rx="1" fill="#6b7176" transform="rotate(315)" />
      <!-- Bulb -->
      <circle cx="0" cy="0" r="9.5" fill="#f7e231" />
      <path d="M -4.5 7 L 4.5 7 L 3.5 14 L -3.5 14 Z" fill="#f7e231" />
      <rect x="-3.5" y="14" width="7" height="4" rx="1.5" fill="#c0c4c8" stroke="#555" stroke-width="0.6" />
      <!-- Atom rings -->
      <ellipse cx="0" cy="0" rx="7" ry="2.6" fill="none" stroke="#222" stroke-width="0.9" transform="rotate(35)" />
      <ellipse cx="0" cy="0" rx="7" ry="2.6" fill="none" stroke="#222" stroke-width="0.9" transform="rotate(-35)" />
      <ellipse cx="0" cy="0" rx="7" ry="2.6" fill="none" stroke="#222" stroke-width="0.9" transform="rotate(90)" />
      <circle cx="0" cy="0" r="1.5" fill="#111" />
    </g>

    <!-- Green Leaves -->
    <ellipse cx="64" cy="159" rx="7" ry="3.5" fill="#1d8f4e" transform="rotate(-25 64 159)" />
    <ellipse cx="136" cy="159" rx="7" ry="3.5" fill="#1d8f4e" transform="rotate(25 136 159)" />

    <!-- Pink Lotus Flower -->
    <g fill="#db2a74" stroke="#ffffff" stroke-width="1.3">
      <path d="M 100 132 Q 112 146 100 165 Q 88 146 100 132 Z" />
      <path d="M 85 136 Q 97 146 97 166 Q 81 154 85 136 Z" />
      <path d="M 115 136 Q 103 146 103 166 Q 119 154 115 136 Z" />
      <path d="M 72 145 Q 88 148 94 166 Q 76 163 72 145 Z" />
      <path d="M 128 145 Q 112 148 106 166 Q 124 163 128 145 Z" />
      <path d="M 69 156 Q 84 155 95 168 Q 77 171 69 156 Z" />
      <path d="M 131 156 Q 116 155 105 168 Q 123 171 131 156 Z" />
      <path d="M 100 162 Q 111 164 100 176 Q 89 164 100 162 Z" />
    </g>
  </g>

  <!-- Inner Shield Border -->
  <path
    d="M 32 45 Q 100 22 168 45 L 168 138 Q 168 184 100 210 Q 32 184 32 138 Z"
    fill="none"
    stroke="#1c2a30"
    stroke-width="2"
  />

  <!-- Left & Right Maroon Ribbon Wing Accents -->
  <g fill="#8c1916" stroke="#ffffff" stroke-width="1.2">
    <path d="M 8 118 Q 22 126 35 124 L 35 152 Q 21 154 8 144 Z" />
    <path d="M 192 118 Q 178 126 165 124 L 165 152 Q 179 154 192 144 Z" />
  </g>
  <g stroke="#ffffff" stroke-width="1.2" fill="none">
    <path d="M 10 127 Q 22 133 34 132" />
    <path d="M 10 135 Q 22 141 34 140" />
    <path d="M 190 127 Q 178 133 166 132" />
    <path d="M 190 135 Q 178 141 166 140" />
  </g>

  <!-- Bottom Maroon Banner Scroll -->
  <path
    d="M 48 168 Q 100 183 152 168 L 156 184 Q 100 201 44 184 Z"
    fill="#8c1916"
    stroke="#ffffff"
    stroke-width="1.3"
  />
  <text x="100" y="185" text-anchor="middle" fill="#ffffff" font-size="7.5" font-family="sans-serif" font-weight="600">PTU</text>

  <!-- Crisp Outer Shield Labels -->
  <text x="100" y="25" text-anchor="middle" fill="#181818" font-size="10.5" font-family="Georgia, serif" font-weight="700" letter-spacing="0.5">TECHNOLOGICAL</text>
  <text x="24" y="88" text-anchor="middle" fill="#181818" font-size="9.5" font-family="Georgia, serif" font-weight="700" transform="rotate(-90 24 88)">PUDUCHERRY</text>
  <text x="176" y="88" text-anchor="middle" fill="#181818" font-size="9.5" font-family="Georgia, serif" font-weight="700" transform="rotate(90 176 88)">UNIVERSITY</text>
  <text x="100" y="220" text-anchor="middle" fill="#181818" font-size="7.2" font-family="Georgia, serif" font-weight="700" letter-spacing="0.4">FORTIFYING WITH WISDOM</text>
</svg>`;

export function getPtuLogoDataUrl(): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(PTU_LOGO_SVG)}`;
}

export const PtuLogo: React.FC<PtuLogoProps> = ({ className = '', size = 30 }) => {
  return (
    <img
      src={getPtuLogoDataUrl()}
      alt="Puducherry Technological University Crest"
      width={size}
      height={Math.round(size * 1.2)}
      className={`object-contain shrink-0 select-none ${className}`}
      draggable={false}
    />
  );
};
