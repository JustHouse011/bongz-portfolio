import { useCallback, useEffect, useRef } from 'react';
import * as THREE from 'three';

export function TransitionGoldAtmosphere({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.OrthographicCamera | null>(null);
  const geometryRef = useRef<THREE.PlaneGeometry | null>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const uniformsRef = useRef<{ uTime: { value: number }; uResolution: { value: THREE.Vector2 } } | null>(null);
  const failedRef = useRef(false);
  const softwareRef=useRef(false);
  const warmedRef=useRef(false),activeRef=useRef(false);

  const ensureRenderer = useCallback(() => {
    if (rendererRef.current || failedRef.current || !ref.current) return;
      try {
        const renderer = new THREE.WebGLRenderer({ canvas: ref.current, alpha: true, antialias: false, powerPreference: 'low-power' });
        renderer.setClearColor(0x000000, 0);
        const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info');softwareRef.current=!!info&&/SwiftShader|llvmpipe|software|WARP/i.test(String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)));
        const scene = new THREE.Scene();
        const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        const geometry = new THREE.PlaneGeometry(2, 2);
        const uniforms = {
          uTime: { value: 0 },
          uResolution: { value: new THREE.Vector2(1, 1) },
        };
        const material = new THREE.ShaderMaterial({
          transparent: true,
          depthTest: false,
          depthWrite: false,
          uniforms,
          fragmentShader: `
        precision highp float;
        uniform float uTime;
        uniform vec2 uResolution;
        float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
        void main(){
          vec2 uv=(gl_FragCoord.xy-.5*uResolution.xy)/uResolution.y;
          float t=uTime*.32;
          float n=noise(uv*2.2+vec2(t,-t*.35));
          float ribbon=sin((uv.y*.75+uv.x*.42+n*.28+t)*10.);
          float edge=pow(1.-abs(ribbon),18.)*.9;
          float silk=smoothstep(.72,1.,ribbon*.5+.5)*.5;
          vec3 gold=vec3(.92,.66,.12);
          vec3 pale=vec3(1.,.86,.42);
          vec3 color=gold*(silk*.7+edge*.6)+pale*edge*.25;
          gl_FragColor=vec4(color,clamp(silk*.52+edge*.68,0.,.82));
        }
      `,
        });
        scene.add(new THREE.Mesh(geometry, material));
        rendererRef.current = renderer;
        sceneRef.current = scene;
        cameraRef.current = camera;
        geometryRef.current = geometry;
        materialRef.current = material;
        uniformsRef.current = uniforms;
      } catch {
        failedRef.current = true;
      }
  }, []);

  // Phase 9.0.2: build the gold shader during idle time after load. ANGLE/D3D11 finishes program
  // executables at the first draw, so compileAsync alone left ~180 ms in the first navigation frame.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let lastInput = performance.now(), handle = 0, cancelled = false;
    const input = () => { lastInput = performance.now(); };
    const events = ['wheel', 'touchstart', 'touchmove', 'pointerdown', 'keydown'] as const;
    events.forEach(type => window.addEventListener(type, input, { passive: true, capture: true }));
    const later = (ms: number) => { handle = window.setTimeout(attempt, ms); };
    const attempt = () => {
      if (cancelled || warmedRef.current) return;
      // Never during the intro, an overlay, recent input or the homepage's own GPU preparation.
      const busy = document.hidden || document.documentElement.dataset.creativeEngine === 'active' || !!document.querySelector('.intro, .home-exhibition[data-home-prepared="false"]');
      if (busy || performance.now() - lastInput < 1000) { later(700); return; }
      const run = () => {
        if (cancelled) return;
        ensureRenderer();
        const renderer = rendererRef.current, scene = sceneRef.current, camera = cameraRef.current, uniforms = uniformsRef.current;
        if (!renderer || !scene || !camera || !uniforms) return;
        void renderer.compileAsync(scene, camera).then(() => {
          if (cancelled || warmedRef.current || activeRef.current) return;
          renderer.setSize(2, 2, false); uniforms.uResolution.value.set(2, 2);
          renderer.render(scene, camera); renderer.clear(); warmedRef.current = true;
        }).catch(() => { failedRef.current = true; });
      };
      if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 1500 }); else run();
    };
    const begin = () => later(4000);
    if (document.readyState === 'complete') begin(); else window.addEventListener('load', begin, { once: true });
    return () => { cancelled = true; clearTimeout(handle); window.removeEventListener('load', begin); events.forEach(type => window.removeEventListener(type, input, { capture: true })); };
  }, [ensureRenderer]);

  useEffect(() => {
    activeRef.current = active;
    if (!active || !ref.current) return;
    if (failedRef.current) return;

    ensureRenderer();
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    const uniforms = uniformsRef.current;
    if (!renderer || !scene || !camera || !uniforms || !ref.current) return;

    let frame = 0;
    const resize = () => {
      const width = ref.current?.clientWidth ?? window.innerWidth;
      const height = ref.current?.clientHeight ?? window.innerHeight;
      const nativeRatio=Math.min(window.devicePixelRatio,window.innerWidth<768?1:1.25);
      const scale=softwareRef.current?Math.min(1,Math.sqrt(700000/(width*height*nativeRatio*nativeRatio))):1;
      renderer.setPixelRatio(nativeRatio*scale);
      renderer.setSize(width, height, false);
      // Scale shader resolution with the buffer to retain the approved field/UVs.
      uniforms.uResolution.value.set(width*scale,height*scale);
    };
    let lastTimestamp: number | null = null;
    const render = (timestamp: number) => {
      if (document.hidden) {
        lastTimestamp = null;
        frame = requestAnimationFrame(render);
        return;
      }
      if (lastTimestamp !== null) uniforms.uTime.value += Math.min(timestamp - lastTimestamp, 50) / 1000;
      lastTimestamp = timestamp;
      renderer.render(scene, camera);
      frame = requestAnimationFrame(render);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(ref.current);
    resize();
    let cancelled=false;
    void renderer.compileAsync(scene,camera).then(()=>{if(!cancelled)frame=requestAnimationFrame(render)}).catch(()=>{failedRef.current=true});

    return () => {
      cancelled=true;
      if (frame) cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [active, ensureRenderer]);

  useEffect(() => () => {
    geometryRef.current?.dispose();
    materialRef.current?.dispose();
    rendererRef.current?.dispose();
    rendererRef.current?.forceContextLoss();
    rendererRef.current = null;
  }, []);

  return <canvas ref={ref} className="engine-gold-canvas" aria-hidden="true" />;
}
