export function AboutMarquee() {
  const items = ['DESIGN', 'CODE', 'CREATE', 'ENGINEER', 'INNOVATE'];
  const set = items.map((item, index) => (
    <span className={`about-marquee-word ${index % 2 ? 'outline' : index === 2 ? 'gold' : ''}`} key={item}><span className="about-marquee-label">{Array.from(item).map((letter,i)=><span className="about-marquee-glyph" key={i}>{letter}</span>)}</span><i aria-hidden="true" /></span>
  ));

  return <div className="about-marquee" role="img" aria-label="DESIGN — CODE — CREATE — ENGINEER — INNOVATE">
    <div className="about-marquee-track" aria-hidden="true">
      <div className="about-marquee-set">{set}</div>
      <div className="about-marquee-set">{set}</div>
    </div>
  </div>;
}
