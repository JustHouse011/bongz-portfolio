export interface CodeSnippet { id: string; filename: string; code: string; }
export const codeSnippets: CodeSnippet[] = [
  { id: 'design-system', filename: 'design-system.ts', code: `interface DesignSystem {
  typography: TypographyTokens;
  colours: ColourTokens;
  spacing: SpacingTokens;
  components: ComponentLibrary;
}

const createDesignSystem = (
  tokens: DesignSystem
): DesignSystem => tokens;` },
  { id: 'digital-experience', filename: 'digital-experience.ts', code: `interface DigitalExperience {
  design: DesignSystem;
  engineering: Architecture;
  motion: MotionSystem;
  accessibility: boolean;
}

const experience = {
  design: 'Human Centred',
  engineering: 'Scalable',
  motion: 'Interactive',
  accessibility: true,
} as const;` },
  { id: 'react', filename: 'Hero.tsx', code: `interface HeroProps {
  title: string;
  subtitle: string;
}

const Hero = ({
  title,
  subtitle,
}: HeroProps) => (
  <section className="hero">
    <h1>{title}</h1>
    <p>{subtitle}</p>
  </section>
);` },
  { id: 'rendering', filename: 'scene.ts', code: `const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  45,
  aspectRatio,
  0.1,
  100
);

camera.position.set(0, 0, 8);

renderer.render(scene, camera);` },
  { id: 'architecture', filename: 'architecture.ts', code: `interface ApplicationArchitecture {
  frontend: 'React';
  language: 'TypeScript';
  rendering: 'Three.js';
  experience: 'Human Centred';
}

const architecture: ApplicationArchitecture = {
  frontend: 'React',
  language: 'TypeScript',
  rendering: 'Three.js',
  experience: 'Human Centred',
};` },
];
