import {useEffect,useRef,useState,type CSSProperties,type RefObject} from 'react';
import gsap from 'gsap';
import {useReducedMotion} from '../../hooks/useReducedMotion';
import {useAutoplay,useSceneProgress,useSeen} from '../../components/case-study/scenes/sceneHooks';
import {seeded,tileKinds,tileOf} from './tiles';
import {files} from './storyFiles';
import './ezitransact.css';

const css=(values:Record<string,string|number>)=>values as CSSProperties;
function Tile({n}:{n:number}){
 const {back,front,shape}=tileOf(n);
 return <svg className="ezi-tile" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" fill={back}/>
  {shape==='square'?<rect x="11.2" y="11.2" width="17.6" height="17.6" fill={front}/>:shape==='quarter'?<path d="M0 0A40 40 0 0 1 40 40L0 40Z" fill={front}/>:<circle cx="20" cy="20" r="16.8" fill={front}/>}
  {shape==='rings'&&<><circle cx="20" cy="20" r="9.6" fill={back}/><circle cx="20" cy="20" r="4" fill={front}/></>}</svg>;
}
type Box=[number,number,number,number];
const size={desktop:[1440,1024.8],signup:[1920,1080]} as const;
/** Part of a real screen, at its true proportions. */
function Crop({id,box:[x,y,w,h],from='desktop',alt='',className=''}:{id:string;box:Box;from?:keyof typeof size;alt?:string;className?:string}){
 const [W,H]=size[from];
 return <span data-client-artifact="screen-crop" className={`ezi-crop ${className}`} style={{aspectRatio:`${w}/${h}`}}><img src={files.picture(id)} alt={alt} loading="lazy" decoding="async" style={{width:`${W/w*100}%`,left:`${-x/w*100}%`,top:`${-y/h*100}%`,height:`${H/h*100}%`}}/></span>;
}

/** Between chapters, one row of tiles turns over. */
export function TileRow(){
 const ref=useRef<HTMLDivElement>(null),seen=useSeen(ref);
 return <div ref={ref} className="ezi-row" data-seen={seen} aria-hidden="true">{[3,0,5,2,7,1,4,6,0,5,3,1].map((n,i)=><i key={i} style={css({'--i':i})}><Tile n={n}/></i>)}</div>;
}

/** Three become one. */
export function EcosystemScene(){
 const ref=useRef<HTMLElement>(null),seen=useSeen(ref);
 return <figure ref={ref} className="case-scene ezi-eco" data-seen={seen}>
  <ul>
   <li><Crop id="safe" box={[545,395,285,335]} className="ezi-eco-safe"/><b>eXpress</b><span>Cash, in a smart safe</span></li>
   <li><Crop id="eWelcome" box={[375,360,340,239]}/><b>ePay</b><span>Cards, transfers and vouchers, online</span></li>
   <li><span data-client-artifact="brand-artwork" className="ezi-eco-tile"><Tile n={1}/></span><b>ePOS</b><span>Cards, at the counter</span></li>
  </ul>
  <svg viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true"><path d="M50 0V20H250V0M150 0V40" pathLength="1"/></svg>
  <p><b>One merchant account</b><span>One sign-up, one menu, one history</span></p>
  <Crop id="dash" box={[0,0,1440,672]} alt="Top of the dashboard that all three products share" className="ezi-eco-dash"/>
  <figcaption>Three products that are different in almost every way, joined by the merchant’s account.</figcaption>
 </figure>;
}

const papers={ePay:['Business registration or trading documents','Proof of business address','Proof of bank account','Trading proof'],eXpress:['Certificate of Incorporation','Proof of address','Memorandum of Incorporation','Recent bank statement','Tax clearance certificate','Partnership agreement','Proof of tax compliance','Copy of ID or passport','Share certificates or agreements']};
/** A pile of documents becomes two lists. */
export function PaperScene(){
 const ref=useRef<HTMLElement>(null),reduced=useReducedMotion();useSceneProgress(ref,reduced);
 return <figure ref={ref} className="case-scene ezi-paper">
  <div>{Object.entries(papers).map(([name,list],g)=><section key={name}><h4>{name}<span>{list.length} documents</span></h4>
   <ul>{list.map((t,i)=>{const column=g?1+i%2:0,row=g?Math.floor(i/2):i,n=g*4+i;return <li key={t} style={css({'--x':`${(1-column)*104+(n*37%60-30)}%`,'--y':`${(2-row)*85+(n*53%70-35)}%`,'--r':`${n*47%34-17}deg`})}>{t}</li>})}</ul></section>)}</div>
  <figcaption>Every document the two applications ask for, by name. ePay lists its four before the form begins.</figcaption>
 </figure>;
}

const branches=[{name:'Products',menu:'Order Devices',items:['eXpress application','ePay application','ePOS']},{name:'Money',menu:'Transact',items:['Transfer','Deposit and withdraw','Request payment','Scan to pay']},{name:'Records',menu:'View Transactions',items:['Transaction history','Recent invoices, on the dashboard']}];
/** The menu unfolds into what a merchant does. */
export function MenuScene(){
 const ref=useRef<HTMLElement>(null),seen=useSeen(ref),reduced=useReducedMotion(),[open,setOpen]=useState(()=>branches.map(()=>reduced));
 const take=useAutoplay(seen&&!reduced,[[350,0],[650,1],[650,2]],(n:number)=>setOpen(o=>o.map((v,i)=>i===n||v)));
 return <figure ref={ref} className="case-scene ezi-menu" data-seen={seen}>
  <div><Crop id="dash" box={[0,130,252,620]} alt="The portal’s side menu"/>
   <ul>{branches.map((b,i)=><li key={b.name} data-open={open[i]}>
    <button type="button" aria-expanded={open[i]} aria-controls={`ezi-branch-${i}`} onClick={()=>{take();setOpen(o=>o.map((v,n)=>n===i?!v:v))}}><b>{b.name}</b><span>{b.menu}</span></button>
    <div id={`ezi-branch-${i}`} inert={!open[i]}><ul>{b.items.map((t,n)=><li key={t} style={css({'--i':n})}>{t}</li>)}</ul></div></li>)}</ul></div>
  <figcaption>Sign-up leads to the dashboard. From there, the menu is grouped by what the merchant is doing. Press a group to open or close it.</figcaption>
 </figure>;
}

const signup:[string,string,string][]=[['bizDone','Business','Name, type of store and contact details'],['addrDone','Address','Where the business trades'],['id','Identity','A South African ID or a passport'],['cam','Camera','A picture of the document'],['ready','Done','The account is open']];
/** The goal question holds still while the form passes. */
export function QuestionScene(){
 return <figure className="case-scene ezi-question"><div>
  <div className="ezi-question-first"><Crop id="goal3" from="signup" box={[60,120,700,860]} alt="The first question in sign-up, What’s your main goal with eZiTransact?, with six answers"/></div>
  <ol tabIndex={0} aria-label="The five steps that follow">{signup.map(([id,t,x],i)=><li key={id}><Crop id={id} from="signup" box={[0,0,1920,1080]} alt={`Sign-up: ${t}`}/><p><i>{i+1}</i><b>{t}</b><span>{x}</span></p></li>)}</ol></div>
  <figcaption>One question first. The five steps of the form follow it.</figcaption>
 </figure>;
}

const body:Box=[285,100,1125,850];
/** Two applications, one shape. The handle is an ordinary slider, so it works by mouse, touch and keyboard. */
export function ShapeScene(){
 const ref=useRef<HTMLElement>(null),seen=useSeen(ref),[at,setAt]=useState(50);
 return <figure ref={ref} className="case-scene ezi-shape" data-seen={seen} style={css({'--at':`${at}%`})}>
  <div className="ezi-shape-names"><b>eXpress</b><b>ePay</b></div>
  <div className="ezi-shape-view"><Crop id="e5d" box={body} alt="ePay application, bank information step"/><Crop id="x3" box={body} alt="eXpress application, business details step"/><i aria-hidden="true"/>
   <input type="range" min="0" max="100" value={at} onChange={event=>setAt(+event.target.value)} aria-label="Compare the two applications" aria-valuetext={`${at} percent eXpress, ${100-at} percent ePay`}/></div>
  <figcaption>Drag the handle, or use the arrow keys. The steps, form, picture and buttons keep their places; the content changes.</figcaption>
 </figure>;
}

const reading:[string,string,Box,Box][]=[
 ['A glance','Four figures, each with its change since last week.',[250,86,1190,172],[262,86,590,172]],
 ['A pattern','Invoices by status, and sales through the year.',[250,258,1190,422],[262,262,470,412]],
 ['A record','Recent invoices, with a customer, date, status and price.',[250,680,1190,344.8],[262,690,640,320]]];
/** The dashboard arrives in the order a merchant reads it. */
export function DashboardScene(){
 const ref=useRef<HTMLElement>(null),reduced=useReducedMotion();useSceneProgress(ref,reduced);
 return <figure ref={ref} className="case-scene ezi-dash">
  <div data-client-artifact="product-reveal" className="ezi-dash-whole"><img src={files.picture('dash')} width="1440" height="1025" alt="The dashboard: four figures, two charts and recent invoices" loading="lazy" decoding="async"/>
   {reading.map(([t,,[x,y,w,h]],i)=><i key={t} aria-hidden="true" style={css({'--i':i,left:`${x/14.4}%`,top:`${y/10.248}%`,width:`${w/14.4}%`,height:`${h/10.248}%`})}/>)}</div>
  <ol>{reading.map(([t,x,,small],i)=><li key={t} style={css({'--i':i})}><b>{t}</b><span>{x}</span><Crop id="dash" box={small}/></li>)}</ol>
  <figcaption>From a glance, to a pattern, to a single record.</figcaption>
 </figure>;
}

/** Follows the scroll position until the visitor takes over. */
function useScrollStep(ref:RefObject<HTMLElement|null>,count:number,still:boolean){
 const [step,setStep]=useState(still?count-1:0),taken=useRef(still);
 useEffect(()=>{
  const element=ref.current!;let running=false;
  const tick=()=>{if(taken.current)return;const box=element.getBoundingClientRect(),p=(innerHeight*.62-box.top)/(innerHeight*.75);setStep(Math.max(0,Math.min(count-1,Math.floor(p*count))))};
  const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting===running)return;running=entry.isIntersecting;if(running)gsap.ticker.add(tick);else gsap.ticker.remove(tick)});
  observer.observe(element);return()=>{observer.disconnect();gsap.ticker.remove(tick)};
 },[ref,count]);
 return[step,(n:number)=>{taken.current=true;setStep(Math.max(0,Math.min(count-1,n)))}] as const;
}
const payment=[{id:'tr',value:'R24,200',text:'Balance before',panel:false},{id:'amt',value:'R300',text:'Amount entered',panel:true},{id:'pin',value:'PIN',text:'Merchant confirms',panel:true},{id:'paid',value:'R302',text:'R300 plus the R2 fee',panel:true},{id:'tr2',value:'R23,898',text:'Balance after',panel:false}];
/** One amount, followed from balance to receipt. */
export function PaymentScene(){
 const ref=useRef<HTMLElement>(null),reduced=useReducedMotion(),[step,go]=useScrollStep(ref,payment.length,reduced),now=payment[step];
 return <figure ref={ref} className="case-scene ezi-pay">
  <div className="ezi-pay-stage" data-panel={now.panel||undefined}><Crop id={step<4?'tr':'tr2'} box={[0,0,1440,1024.8]} alt={now.panel?'':`Transact page, balance ${now.value}`} className="ezi-pay-page"/>
   {payment.filter(p=>p.panel).map(p=><Crop key={p.id} id={p.id} box={[913,0,527,1024.8]} alt={p.id===now.id?`Panel: ${p.text}`:''} className={`ezi-pay-panel${p.id===now.id?' on':''}`}/>)}</div>
  <div className="ezi-pay-side"><p aria-live="polite"><b>{now.value}</b><span>{now.text}</span></p>
   <ol>{payment.map((p,i)=><li key={p.id} aria-current={i===step?'step':undefined} data-past={i<step||undefined}><span>{p.text}</span><b>{p.value}</b></li>)}</ol>
   <div className="ezi-pay-go"><button type="button" disabled={step===0} onClick={()=>go(step-1)}>Previous</button><button type="button" disabled={step===payment.length-1} onClick={()=>go(step+1)}>Next</button></div></div>
  <figcaption>R24,200 less R302 is R23,898. The amounts agree on every screen.</figcaption>
 </figure>;
}

const pocket:[string,string][]=[['home','Scan in the centre'],['scan','Read the code'],['pay','Enter the amount'],['ok','The same facts']];
/** The panel leaves the desktop and becomes the phone. */
export function HandScene(){
 const ref=useRef<HTMLElement>(null),seen=useSeen(ref);
 return <figure ref={ref} className="case-scene ezi-hand" data-seen={seen}>
  <div className="ezi-hand-desk"><Crop id="amt" box={[0,0,1440,1024.8]} alt="Entering an amount in a panel on the desktop"/><Crop id="amt" box={[913,0,527,1024.8]} className="ezi-hand-panel"/></div>
  <ul tabIndex={0} aria-label="Four payment screens on the phone">{pocket.map(([id,t],i)=><li key={id} style={css({'--i':i})}><img src={files.picture(id)} width="375" height="812" alt={`Phone: ${t}`} loading="lazy" decoding="async"/><span>{t}</span></li>)}</ul>
  <figcaption>The side panel became a full screen, and Scan took the centre of the tab bar. The balance, the amount and the receipt stayed.</figcaption>
 </figure>;
}

const families=[['#662d91','#642c8e'],['#d1df5a','#bdd230','#bcd130'],['#f8eed3','#f2edd4','#f6f0e1']],names=['Purple','Lime','Cream'];
const sizes:[number,number][]=[[16.99,40],[29.94,36],[12.37,32],[20.25,24],[9.21,20],[14.44,16],[13.42,14],[12.63,12]];
/** Near-copies gather into one set. The first values are ones found in the original file. */
export function DriftScene(){
 const ref=useRef<HTMLElement>(null),reduced=useReducedMotion();useSceneProgress(ref,reduced);
 return <figure ref={ref} className="case-scene ezi-drift">
  <div className="ezi-drift-colours">{families.map((f,i)=><div key={names[i]} style={css({'--n':f.length})}><p data-client-artifact="colour-reference">{f.map((c,n)=><i key={c} style={css({background:c,'--k':n})}/>)}</p><b>{names[i]}</b><span>Near-copies gathered into one</span></div>)}</div>
  <ol aria-label="Eight of the 46 text sizes found, and the eight sizes kept">{sizes.map(([a,b])=><li key={b} style={css({'--a':a,'--b':b})}><b aria-hidden="true">Aa</b><span><del>{a}</del> <ins>{b}</ins></span></li>)}</ol>
  <figcaption>Eight of the 46 text sizes found in the original file, and the eight that replace them in the documented system.</figcaption>
 </figure>;
}

const bricks=(()=>{const next=seeded(23);return Array.from({length:88},()=>Math.floor(next()*tileKinds))})();
/** The finished wall. */
export function WallScene(){
 const ref=useRef<HTMLElement>(null),seen=useSeen(ref);
 return <figure ref={ref} className="case-scene ezi-wall" data-seen={seen}><p>Separate pieces, one grid.</p>{bricks.map((n,i)=><i key={i} aria-hidden="true" style={css({'--i':i*29%31})}><Tile n={n}/></i>)}</figure>;
}
