import {Canvas} from '@react-three/fiber';
import {Component,useCallback,useEffect,useRef,useState,type ReactNode} from 'react';
import gsap from 'gsap';
import {site} from '../../config/site';
import {heroSlides} from '../../config/heroSlides';
import {responsiveHeroAttributes} from '../../config/heroImage';
import {introTimeline} from '../../config/introTimeline';
import {IntroScene} from './IntroScene';
import {IntroFallback} from './IntroFallback';
import '../../styles/intro.css';

class SceneBoundary extends Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}>{
  state={failed:false};
  static getDerivedStateFromError(){return{failed:true}}
  render(){return this.state.failed?this.props.fallback:this.props.children}
}
function supportsWebGL(){
  try{
    const canvas=document.createElement('canvas');const context=canvas.getContext('webgl2')||canvas.getContext('webgl');
    const supported=!!context;context?.getExtension('WEBGL_lose_context')?.loseContext();return supported;
  }catch{return false}
}
function loadImage(src:string,responsive=false){return new Promise<HTMLImageElement>((resolve,reject)=>{
  const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error(`Could not load ${src}`));
  if(responsive){const selected=responsiveHeroAttributes(innerWidth);image.srcset=selected.srcSet;image.sizes=selected.sizes;}image.src=src;
})}
export function CinematicIntro({complete,onReveal}:{complete:()=>void;onReveal:()=>void}){
  const root=useRef<HTMLDivElement>(null),revealed=useRef(false),finished=useRef(false);
  const [webgl]=useState(supportsWebGL);
  const [logo,setLogo]=useState<HTMLImageElement|null>(null);
  const [loaded,setLoaded]=useState(0),[assetsReady,setAssetsReady]=useState(false),[failed,setFailed]=useState(false);
  const [running,setRunning]=useState(false),[stage,setStage]=useState(introTimeline.stages[0].label);
  const [visible,setVisible]=useState(()=>!document.hidden);
  const finish=useCallback(()=>{if(finished.current)return;finished.current=true;complete()},[complete]);
  const reveal=useCallback(()=>{
    if(revealed.current||finished.current)return;revealed.current=true;onReveal();
    gsap.to(root.current,{opacity:0,duration:.95,ease:'power2.inOut'});
  },[onReveal]);
  const sceneReady=useCallback(()=>setRunning(true),[]);
  const changeStage=useCallback((label:string)=>setStage(label),[]);
  useEffect(()=>{
    let cancelled=false;let count=0;
    const track=<T,>(promise:Promise<T>)=>promise.then(value=>{count++;if(!cancelled)setLoaded(count);return value});
    void Promise.allSettled([
      track(loadImage(site.logo).then(image=>{if(!cancelled)setLogo(image)})),
      track(loadImage(heroSlides[0].media.type==='image'?heroSlides[0].media.src:heroSlides[0].media.poster??site.logo,heroSlides[0].media.responsive)),
      track(document.fonts.ready),
    ]).then(results=>{if(cancelled)return;setFailed(results[0].status==='rejected');setAssetsReady(true)});
    const visibility=()=>setVisible(!document.hidden);document.addEventListener('visibilitychange',visibility);
    const element=root.current;
    return()=>{cancelled=true;document.removeEventListener('visibilitychange',visibility);gsap.killTweensOf(element)};
  },[]);
  const fallback=<IntroFallback onReveal={reveal} onComplete={finish}/>;
  return <div ref={root} className="intro intro-experience" role="dialog" aria-modal="true" aria-label="Bongani Nombamba brand introduction" data-stage={stage} data-assets-ready={assetsReady} data-running={running}>
    {assetsReady&&(webgl&&!failed&&logo?<SceneBoundary fallback={fallback}>
      <div className="intro-scene" aria-hidden="true">
        <Canvas frameloop={visible?'always':'never'} dpr={[1,innerWidth<600?1.25:1.5]} camera={{position:[0,.06,10],fov:40,near:.1,far:60}}
          gl={{alpha:true,antialias:false,powerPreference:'high-performance'}} onCreated={({gl})=>gl.setClearColor('#000000',0)}>
          <IntroScene image={logo} onReveal={reveal} onComplete={finish} onStage={changeStage} onReady={sceneReady}/>
        </Canvas>
      </div>
    </SceneBoundary>:fallback)}
    <div className="intro-vignette" aria-hidden="true"/>
    <div className="intro-editorial" aria-hidden="true"><span>DESIGN.</span><span>CODE.</span><span>CREATE.</span></div>
    <div className="intro-discipline" aria-hidden="true"><span>GRAPHIC / UX/UI DESIGN</span><i/><span>FRONTEND ENGINEERING</span></div>
    <div className="intro-status" role={assetsReady?undefined:'status'}>
      <span>{assetsReady?stage:'LOADING ESSENTIAL ASSETS'}</span>
      {!assetsReady&&<><span>{Math.round(loaded/3*100)}%</span><div className="asset-progress" role="progressbar" aria-label="Essential assets" aria-valuemin={0} aria-valuemax={3} aria-valuenow={loaded}><i style={{transform:`scaleX(${loaded/3})`}}/></div></>}
    </div>
    <button autoFocus onClick={finish} className="skip-intro">Skip intro <span aria-hidden="true">—</span></button>
  </div>;
}

