/** An arched pantry niche with a few still-life objects. Pure decoration. */
export function PantryScene({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 400 480" className={className} preserveAspectRatio="xMidYMax meet">
      <defs>
        <linearGradient id="scene-wall" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#d9c3a0" />
          <stop offset="1" stopColor="#eee0c6" />
        </linearGradient>
        <linearGradient id="scene-wood" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#8a6243" />
          <stop offset="1" stopColor="#573926" />
        </linearGradient>
        <clipPath id="scene-arch">
          <path d="M20 480V200a180 180 0 0 1 360 0v280z" />
        </clipPath>
      </defs>
      <g clipPath="url(#scene-arch)">
        <path d="M20 0h360v480H20z" fill="url(#scene-wall)" />
        <path d="M20 0h70L20 300z" fill="#6b4831" opacity="0.1" />
        <circle cx="290" cy="120" r="90" fill="#f7ecd6" opacity="0.6" />

        {/* Upper shelf: olive branch in a vase, bowls, oil */}
        <g fill="none" stroke="#5c6239" strokeWidth="3" strokeLinecap="round">
          <path d="M116 178C112 132 126 92 152 62" />
          <path d="M115 160C104 130 92 112 74 98" />
        </g>
        <g fill="#7c8350">
          <ellipse cx="136" cy="68" rx="6" ry="17" transform="rotate(-28 136 68)" />
          <ellipse cx="156" cy="84" rx="6" ry="17" transform="rotate(62 156 84)" />
          <ellipse cx="121" cy="92" rx="6" ry="17" transform="rotate(-42 121 92)" />
          <ellipse cx="143" cy="108" rx="6" ry="17" transform="rotate(66 143 108)" />
          <ellipse cx="108" cy="124" rx="6" ry="15" transform="rotate(-6 108 124)" />
          <ellipse cx="80" cy="116" rx="5" ry="15" transform="rotate(-78 80 116)" />
          <ellipse cx="94" cy="100" rx="5" ry="14" transform="rotate(12 94 100)" />
          <ellipse cx="132" cy="138" rx="6" ry="15" transform="rotate(64 132 138)" />
        </g>
        <path d="M100 176h32l-4 14c12 8 16 20 12 34-2 8-8 14-14 16h-20c-6-2-12-8-14-16-4-14 0-26 12-34z" fill="#b9784e" />
        <path d="M98 172h36v6H98z" fill="#99603c" />
        <path d="M186 240c-20 0-32-12-34-28h84c-2 16-14 28-34 28z" fill="#f8efdd" />
        <path d="M190 212c-16 0-26-10-28-22h64c-2 12-12 22-28 22z" fill="#d6b67a" />
        <path d="M270 240v-62c0-14 12-16 12-30v-24h20v24c0 14 12 16 12 30v62z" fill="#a3a873" />
        <path d="M270 200h44v26h-44z" fill="#f8efdd" />
        <path d="M280 112h24v14h-24z" fill="#6b4831" />
        <path d="M20 240h360v14H20z" fill="url(#scene-wood)" />
        <path d="M20 254h360v10H20z" fill="#573926" opacity="0.16" />

        {/* Lower shelf: grain jars, bread, tin */}
        <path d="M66 330h66q12 6 12 18v66q0 12-12 12H66q-12 0-12-12v-66q0-12 12-18z" fill="#fff8ea" />
        <path d="M54 364h90v50q0 12-12 12H66q-12 0-12-12z" fill="#d9b66c" />
        <path d="M62 314h74v16H62z" fill="#6b4831" />
        <path d="M168 352h48q10 5 10 15v47q0 12-12 12h-44q-12 0-12-12v-47q0-10 10-15z" fill="#fff8ea" />
        <path d="M158 388h68v26q0 12-12 12h-44q-12 0-12-12z" fill="#8a6242" />
        <path d="M164 338h56v14h-56z" fill="#b38a45" />
        <path d="M244 426c-10-40 14-62 54-62s62 22 52 62z" fill="#c98f52" />
        <path d="M270 376q10 10 6 26M298 368q10 12 6 30M326 376q8 10 4 24" fill="none" stroke="#f1d6a4" strokeWidth="5" strokeLinecap="round" />
        <path d="M20 426h360v14H20z" fill="url(#scene-wood)" />
        <path d="M20 440h360v40H20z" fill="#573926" opacity="0.14" />
      </g>
      <path d="M20 480V200a180 180 0 0 1 360 0v280" fill="none" stroke="#b38a45" strokeWidth="2" />
      <path d="M8 480V200a192 192 0 0 1 384 0v280" fill="none" stroke="#b38a45" strokeOpacity="0.45" />
    </svg>
  );
}
