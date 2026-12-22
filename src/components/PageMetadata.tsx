import { useEffect } from 'react';
import { findCaseStudy } from '../case-studies/registry';
import { useLocation } from 'react-router-dom';

const identity = 'Digital Solutions Architect & Creative Technologist';
const disciplines = ['Graphic Design & Visual Communication', 'Product Design & UX/UI', 'Frontend Engineering', 'Digital Solutions Architecture', 'Creative Technology & Innovation'];
const homeDescription = 'Bongani Nombamba — Graphic Design, Product Design & UX/UI, Frontend Engineering, Digital Solutions Architecture and Creative Technology.';
export function PageMetadata() {
  const { pathname } = useLocation();
  useEffect(() => {
    const study = findCaseStudy(pathname);
    const title = study ? `${study.title} case study — Bongani Nombamba` : pathname === '/about' ? 'About Me — Bongani Nombamba' : pathname === '/expertise' ? 'Expertise — Bongani Nombamba' : pathname === '/' ? `Bongani Nombamba — ${identity}` : 'Page not found — Bongani Nombamba';
    const description = study ? study.description : pathname === '/about' ? 'Meet Bongani Nombamba, a multidisciplinary creative professional with over 17 years across visual communication, human-centred design and frontend engineering.' : pathname === '/expertise' ? 'Explore five disciplines: Graphic Design & Visual Communication, Product Design & UX/UI, Frontend Engineering, Digital Solutions Architecture and Creative Technology & Innovation.' : homeDescription;
    document.title = title;
    for (const [key, value, attribute] of [['description', description, 'name'], ['og:title', title, 'property'], ['og:description', description, 'property'], ['og:type', 'website', 'property'], ['og:site_name', 'Bongani Nombamba', 'property'], ['twitter:card', 'summary', 'name'], ['twitter:title', title, 'name'], ['twitter:description', description, 'name']]) {
      let meta = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
      if (!meta) { meta = document.createElement('meta'); meta.setAttribute(attribute, key); document.head.append(meta); }
      meta.content = value;
    }
    // A study may name a sharing image (Phase 13.8). Elsewhere the image tags are removed, so none goes stale between pages.
    const image = study?.image ? new URL(study.image, location.origin).href : '';
    for (const [key, attribute] of [['og:image', 'property'], ['twitter:image', 'name']] as const) {
      let meta = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
      if (!image) { meta?.remove(); continue; }
      if (!meta) { meta = document.createElement('meta'); meta.setAttribute(attribute, key); document.head.append(meta); }
      meta.content = image;
    }
    if (image) document.head.querySelector<HTMLMetaElement>('meta[name="twitter:card"]')?.setAttribute('content', 'summary_large_image');
    let data = document.head.querySelector<HTMLScriptElement>('#professional-identity');
    if (!data) { data = document.createElement('script'); data.id = 'professional-identity'; data.type = 'application/ld+json'; document.head.append(data); }
    data.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: 'Bongani Nombamba', jobTitle: identity, description: homeDescription, knowsAbout: disciplines });
  }, [pathname]);
  return null;
}
