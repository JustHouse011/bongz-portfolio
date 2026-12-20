const snippets = [
  `interface Experience {\n  design: boolean;\n  engineering: boolean;\n  creativity: boolean;\n}\n\nconst experience: Experience = {\n  design: true,\n  engineering: true,\n  creativity: true,\n};`,
  `export default function ExperienceCanvas() {\n  return (\n    <main>\n      <Blueprint />\n      <GoldPortal />\n    </main>\n  );\n}`,
  `const timeline = gsap.timeline();\ntimeline\n  .to('.canvas', { scale: 1.04 })\n  .from('.architecture', { opacity: 0 })\n  .call(revealDestination);`,
];

function highlight(line: string) {
  return line.split(/(interface|const|export|default|function|return|true|false|Experience|gsap|timeline)/g).map((part, index) => {
    const keyword = /^(interface|const|export|default|function|return|true|false|gsap|timeline)$/.test(part);
    return <span className={keyword ? 'engine-code-keyword' : ''} key={`${part}-${index}`}>{part}</span>;
  });
}

export function TransitionCodePanels({ active = false }: { active?: boolean }) {
  const mobile = active && window.matchMedia('(max-width: 700px)').matches;
  return <div className="engine-code-stage" style={active ? { display: 'grid' } : undefined} aria-hidden="true">
    {snippets.map((snippet, panelIndex) => <div className={`engine-code-panel engine-code-panel-${panelIndex + 1}`} style={mobile && panelIndex > 0 ? { display: 'none' } : undefined} key={snippet}>
      <div className="engine-code-bar"><i /><i /><i /><span>ExperienceCanvas.tsx</span></div>
      <pre>{snippet.split('\n').map((line, lineIndex) => <code key={`${line}-${lineIndex}`}>{highlight(line)}{'\n'}</code>)}</pre>
    </div>)}
  </div>;
}
