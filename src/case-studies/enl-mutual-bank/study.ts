import type {CaseStudy,Evidence,NarrativeChapter,Still,StoryBlock,StoryChapter,StoryData,ViewportImage} from '../types';
import narrative from './narrative.json';
import story from './story.json';
import {effort,routeMap} from './journeys';
import {prototype} from './prototype';
import desktopHome from './assets/desktop-home.webp';
import tabletHome from './assets/tablet-home.webp';
import mobileHome from './assets/mobile-home.webp';
import mobileMenu from './assets/mobile-menu.webp';
import accounts from './assets/desktop-accounts.webp';
import payments from './assets/desktop-payments.webp';
import transfer from './assets/desktop-transfer.webp';
import statements from './assets/desktop-statements.webp';
import stepType from './assets/step-type.webp';
import stepBiometrics from './assets/step-biometrics.webp';
import stepContact from './assets/step-contact.webp';
import stepIdentity from './assets/step-identity.webp';
import stepAbout from './assets/step-about.webp';
import transferForm from './assets/transfer-form.webp';
import transferConfirm from './assets/transfer-confirm.webp';
import transferDone from './assets/transfer-done.webp';

/**
 * The story approved on 18 December 2026 (Phase 10.8), generated into story.json by scripts/phase108/build-portfolio.mjs.
 * scripts/phase118/editorial.mjs then applies the final wording of Phase 11.8.
 * The approved scenes of Phase 10 are placed in it as the Phase 10.8 storyboard describes.
 */
const home:ViewportImage[]=[
 {kind:'desktop',label:'Desktop',width:1440,height:900,src:desktopHome,alt:'Portal dashboard on desktop, with the menu beside the content'},
 {kind:'tablet',label:'Tablet',width:768,height:1024,src:tabletHome,alt:'Portal dashboard on a tablet, with a narrow menu and cards in pairs'},
 {kind:'mobile',label:'Mobile',width:390,height:844,src:mobileHome,alt:'Portal dashboard on a phone, with cards in one column and a floating menu button'},
];
/** Screens in the order the prototype shows them, from 04-interaction-manifest. One press leaves each screen. */
const press=import.meta.glob<string>('./assets/press/*.webp',{eager:true,query:'?url',import:'default'});
const screens=(list:[string,string?][])=>list.map(([name,file])=>({name,src:file?press[`./assets/press/${file}.webp`]:undefined}));
const person=screens([['Homepage'],['Choose an account','personal-01-welcome'],['Choose an ID type','personal-02-identification'],['ID details','personal-03a-sa-id'],['Face check','personal-04-biometrics'],['Contact details','personal-05-contact'],['Security code','personal-06-otp'],['Login details','personal-07-login-details'],['About you','personal-08-about-you'],['Address','personal-09-address'],['Income','personal-11-income'],['Terms','personal-12-terms'],['Thank you','personal-13-success']]);
const company=screens([['Homepage'],['Choose a business account'],['Choose a business type'],['Create the company profile','business-03b-create-private-company'],['Choose an ID type','business-04-identification'],['ID details','business-05a-sa-id'],['Face check','business-06-biometrics'],['Contact details','business-07-contact'],['Security code','business-08-otp'],['Login details','business-09-login-details'],['Directors: personal details','business-10a-directors-personal'],['Directors: address','business-10b-directors-address'],['Directors: identity','business-10c-directors-identity'],['Business details','business-11a-details'],['Business address','business-11b-address'],['Business contact and compliance','business-11c-compliance'],['Company documents','business-12a-compliance-docs-private-company'],['Authorised signatory','business-13-authorised-signatory'],['Signatory documents','business-14-signatory-docs'],['Who owns the company','business-16-ubo-ownership'],['Ownership agreement','business-17-ubo-agreement'],['Review','business-18-review'],['Terms','business-19-terms'],['Thank you','business-20-success']]);
const card=(src:string,alt:string,caption:string):Still=>({src,alt,caption,width:640,height:860});

/** The approved scenes, unchanged. */
const scenes={
 paths:{type:'paths',unit:'presses',start:{item:1,step:10},items:[{label:'A person',steps:person},{label:'A private company',steps:company}],
  missing:'This screen is mostly photographs, so it is named but not shown.',
  caption:'Opening an account. Each mark is one press in the prototype, from the homepage until “Thank you” closes. Hover over a mark or tap it to see that screen.'},
 flow:{type:'flow',gate:'The interface',
  through:{items:['Prove who you are','Confirm before money moves','Name who owns the company'],result:'The customer sees these, with a reason'},
  absorbed:{items:['A new layout for each service','Where did I stop?','Which step comes next?'],result:'These stop here'}},
 credit:{type:'credit',items:[
  {title:'Figma Make project',text:'Where the code began'},
  {title:'Customer Portal',text:'The working front end',claim:{title:'Frontend Engineer',text:'Account applications, payments and transfers, the dashboard, shared navigation and responsive behaviour'}},
  {title:'Design system',text:'Rebuilt with AI assistance'},
 ]},
 steps:{type:'steps',label:'Five screens from a personal application',alternative:'The alternative: one long form',
  cards:[
   card(stepType,'Application step that asks for the type of ID','Choose an ID type'),
   {...card(stepIdentity,'Application step that asks for an ID number and proof of ID','The ID number is entered once'),field:{x:45,y:453,w:510,h:57}},
   card(stepBiometrics,'Application step that takes a photograph of the customer','Face check'),
   card(stepContact,'Application step that asks for contact details','Contact details'),
   {...card(stepAbout,'Application step that asks for title, gender, name and date of birth','It fills in the date of birth'),field:{x:37,y:662,w:526,h:58}},
  ],carry:{from:1,to:4,entered:'900101 ••••',used:'1990/01/01'},
  caption:'Five of the screens in a personal application. The security code and login steps are left out.'},
 facts:{type:'facts',labels:['Amount','From','To','Reference'],screens:[
  {src:transferForm,width:795,height:458,alt:'Transfer form with two accounts, an amount of R100 and a reference',caption:'Say what you want',rects:[{x:30,y:320,w:354,h:44},{x:2,y:5,w:786,h:95},{x:2,y:151,w:786,h:95},{x:403,y:320,w:356,h:44}]},
  {src:transferConfirm,width:500,height:304,alt:'Confirmation that repeats the amount, both accounts and the reference above the security code boxes',caption:'See it again, then decide',rects:[127,152,177,202].map(y=>({x:33,y,w:434,h:24}))},
  {src:transferDone,width:442,height:548,alt:'Success message that repeats the amount, both accounts, the reference and the date',caption:'See what happened',rects:[275,303,332,360].map(y=>({x:50,y,w:338,h:26}))},
 ],middle:{label:'Show the confirmation step',with:'The amount, both accounts and the reference are repeated beside the security code.',without:'Without this step, the facts come back only after the money has moved. This is a comparison: the portal always shows the step for a transfer.'}},
 frame:{type:'frame',frameAlt:'The shared menu and header',services:[{label:'Dashboard',src:desktopHome},{label:'Accounts',src:accounts},{label:'Payments',src:payments},{label:'Transfer',src:transfer},{label:'Statements',src:statements}],
  fixed:'The frame stays: menu, header, search',changing:'Only the content changes',count:{value:'13',label:'places in the menu already'}},
 track:{type:'track',caption:'The same menu on a desktop, a tablet and a phone.',images:[
  {...home[0],target:{x:0,y:0,w:70,h:900},note:'Always in view.'},
  {...home[1],target:{x:0,y:0,w:70,h:1024},note:'Always in view, narrow.'},
  {...home[2],src:mobileMenu,alt:'Portal on a phone, with the menu open as a drawer over the dashboard',target:{x:0,y:0,w:177,h:844},note:'Opens when asked for.'},
 ]},
 ledger:{type:'ledger',items:[{label:'What exists',value:'32 journeys',text:'that can be followed to the end in the Figma prototype'},{label:'What does not',value:'Customer evidence',text:'There is no customer testing yet',missing:true}]},
 effort,routeMap,
} satisfies Record<string,Evidence>;
type Scene=keyof typeof scenes;
const scene=(name:Scene):{k:'scene';scene:Evidence}=>({k:'scene',scene:scenes[name]});

/** Where each scene goes: after a block, in place of a block, or at the end of a chapter. Every rule must find its block. */
type Place={chapter:string;scene:Scene}&({after:(b:StoryBlock)=>boolean}|{replace:(b:StoryBlock)=>boolean}|{end:true});
const isFig=(id:string)=>(b:StoryBlock)=>b.k==='fig'&&b.items[0].id===id,isDia=(name:string)=>(b:StoryBlock)=>b.k==='dia'&&b.name===name,isStats=(b:StoryBlock)=>b.k==='stats';
const places:Place[]=[
 /** The effort scene shows the same three counts as the approved figures, so it takes their place; the counting rule stays as text. */
 {chapter:'context',scene:'effort',replace:isStats},
 {chapter:'context',scene:'paths',replace:isFig('apply-id-type')},
 {chapter:'context',scene:'flow',end:true},
 {chapter:'approach',scene:'credit',end:true},
 {chapter:'architecture',scene:'routeMap',after:isDia('registration')},
 {chapter:'experience',scene:'steps',replace:isFig('apply-account')},
 {chapter:'validation',scene:'ledger',end:true},
];
/** Decisions 2, 3 and 4 show their approved scene in place of the still pictures. */
const decisionScenes:Record<string,Scene>={'02':'frame','03':'facts','04':'track'};
function place(chapter:StoryChapter):StoryBlock[]{
 let blocks=chapter.blocks.map((b):StoryBlock=>b.k==='decision'&&decisionScenes[b.n]?{...b,visual:scene(decisionScenes[b.n])}:b);
 for(const p of places.filter(p=>p.chapter===chapter.id)){
  if('end' in p){blocks=[...blocks,scene(p.scene)];continue}
  const test='after' in p?p.after:p.replace,i=blocks.findIndex(test);if(i<0)throw Error(`No place for ${p.scene} in ${chapter.id}`);
  const old=blocks[i],keep:StoryBlock[]='after' in p?[old]:old.k==='stats'&&old.note?[{k:'p',text:old.note}]:[];
  blocks=[...blocks.slice(0,i),...('after' in p?keep:[]),scene(p.scene),...('after' in p?[]:keep),...blocks.slice(i+1)];
 }
 return blocks;
}
const chapters=story.chapters as StoryChapter[];
export const storyData:StoryData={pictures:story.pictures as StoryData['pictures'],diagrams:story.diagrams as StoryData['diagrams'],
 demo:{title:'Walk through the portal',journeys:story.demo},uncropped:['apply-errors'],
 close:{statement:'Great digital banking experiences are built at the intersection of thoughtful design, reliable engineering and an uncompromising commitment to the customer experience.',label:'Next project',title:'eZiTransact'},
 files:()=>import('./storyFiles'),
};
const emptyChapter=(c:StoryChapter):NarrativeChapter=>({number:+c.n,label:c.nav,title:c.title,blocks:[]});
export const study:CaseStudy={
 id:'enl-mutual-bank',index:'01',title:'eNL Mutual Bank Customer Portal',headingLines:['eNL MUTUAL','BANK.'],
 summary:story.meta.headline,role:'Frontend Engineer',platform:'Responsive banking portal',
 field:{base:'#592083',light:'#7c539c'},
 opening:{context:narrative.disciplines,statement:'One portal, three viewports, drawn at the same scale.',devices:home,disclosure:'Working frontend'},
 sections:chapters.map(c=>({id:c.id,nav:c.nav,chapter:emptyChapter(c),story:{...c,blocks:place(c)}})),
 storyData,prototype:prototype&&{before:'conclusion',config:prototype},
};
/** Every approved scene in the order the story shows it. */
export const storyScenes:Evidence[]=study.sections.flatMap(s=>s.story!.blocks.flatMap(b=>b.k==='scene'?[b.scene]:b.k==='decision'&&b.visual.k==='scene'?[b.visual.scene]:[]));
