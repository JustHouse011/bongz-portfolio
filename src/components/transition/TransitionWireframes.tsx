export function TransitionWireframes({ active = false }: { active?: boolean }) {
  return <div className="engine-wire-stage" style={active ? { display: 'grid' } : undefined} aria-hidden="true">
    <svg className="engine-wireframe" viewBox="0 0 900 540" fill="none" style={{ filter: 'none' }}>
      <g className="engine-wire-grid">
        {Array.from({ length: 10 }).map((_, index) => <path key={`v-${index}`} d={`M ${index * 100} 0 V 540`} />)}
        {Array.from({ length: 6 }).map((_, index) => <path key={`h-${index}`} d={`M 0 ${index * 108} H 900`} />)}
      </g>
      <g className="engine-wire-desktop">
        <rect x="80" y="62" width="520" height="416" rx="2" />
        <rect x="108" y="88" width="464" height="42" rx="2" />
        <rect x="108" y="154" width="210" height="248" rx="2" />
        <rect x="340" y="154" width="232" height="92" rx="2" />
        <rect x="340" y="268" width="232" height="134" rx="2" />
        <path d="M128 182 H292 M128 206 H260 M128 230 H276 M128 254 H220" />
        <rect x="130" y="346" width="82" height="28" rx="2" />
      </g>
      <g className="engine-wire-mobile">
        <rect x="640" y="120" width="176" height="300" rx="12" />
        <rect x="658" y="150" width="140" height="30" rx="2" />
        <rect x="658" y="198" width="140" height="96" rx="2" />
        <path d="M674 316 H782 M674 340 H748 M674 364 H770" />
      </g>
      <g className="engine-wire-guides">
        <path d="M40 270 H860" /><path d="M450 28 V512" /><circle cx="450" cy="270" r="7" />
      </g>
    </svg>
  </div>;
}
