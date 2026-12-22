import type {ComponentType,ReactNode} from 'react';
/**
 * Reusable case study model. A study is typed content plus assets; the page, navigation, reading levels
 * and opening scene are shared. To add a project: create src/case-studies/<id>/ and register it.
 */
export interface TextBlock{lead?:string;text:string;/** Points the owner still has to confirm, shown in the local review view only. */confirm?:string[]}
/** `question` is set apart from the text. `break` ends a run of subheadings, so the next paragraph closes the chapter. */
export type NarrativeBlock=|({kind:'p'}&TextBlock)|({kind:'h3'}&TextBlock)|({kind:'h4'}&TextBlock)|({kind:'question'}&TextBlock)|{kind:'break'}|{kind:'list'|'steps';items:TextBlock[]}|{kind:'table';head:string[];rows:string[][]};
/** One chapter of the approved document: the main story, and the optional detail that opens underneath. */
export interface NarrativeChapter{number:number;/** Short name shown above the headline. */label?:string;title:string;blocks:NarrativeBlock[];detail?:{title:string;blocks:NarrativeBlock[]}}
export type ViewportKind='desktop'|'tablet'|'mobile';
export interface ViewportImage{kind:ViewportKind;label:string;width:number;height:number;src:string;alt:string}
export interface Still{src:string;alt:string;width:number;height:number;caption:string}
/** A rectangle in the pixels of the image it belongs to. */
export interface Rect{x:number;y:number;w:number;h:number}
/** One screen on a journey map. `at` runs along the journey, `lane` across it: 0 is the part every route shares. */
export interface JourneyStop{id:string;at:number;lane:number;name:string;asks:number;label?:string;/** Moves the name clear of a bend or a neighbour. */drop?:boolean;anchor?:'start'|'end'}
/** What a chapter shows next to its text. Every scene is data only, so each study can use any of them. */
export type Evidence=
 |{type:'stills';items:Still[]}
 /** Journeys drawn at one scale. Each mark opens its own screen. */
 |{type:'paths';items:{label:string;steps:{name:string;src?:string}[]}[];start:{item:number;step:number};unit:string;missing:string;caption:string}
 /** Things that pass through the interface, and things it absorbs. */
 |{type:'flow';gate:string;through:{items:string[];result:string};absorbed:{items:string[];result:string}}
 /** Where the work came from, and what is claimed. */
 |{type:'credit';items:{title:string;text:string;claim?:{title:string;text:string;note?:string;confirm?:string}}[]}
 /** A form split into screens, with one answer carried between two of them. */
 |{type:'steps';label:string;alternative:string;cards:(Still&{field?:Rect})[];carry:{from:number;to:number;entered:string;used:string};caption:string}
 /** The same facts on every screen, and what happens without the middle one. */
 |{type:'facts';labels:string[];screens:(Still&{rects:Rect[]})[];middle:{label:string;with:string;without:string}}
 /** A frame that stays while services change inside it. */
 |{type:'frame';frameAlt:string;services:{label:string;src:string}[];fixed:string;changing:string;count:{value:string;label:string}}
 /** One element followed through every screen size. */
 |{type:'track';images:(ViewportImage&{target:Rect;note:string})[];caption:string}
 /** A row of buttons that a check accepts and a screen edge hides. */
 |{type:'reach';screen:{src:string;alt:string;width:number;height:number};row:{src:string;width:number;height:number;left:number;top:number;edge:number;items:{label:string;x:number;w:number}[]};views:{label:string;question:string;answer:string;text:string}[];swipe:string;caption:string}
 /** Journeys as curves: what every screen asks for. Only counted values, never an assumed feeling. */
 |{type:'effort';unit:string;top:number;ticks:number[];wash:number;series:{label:string;steps:{name:string;asks:number}[]}[];peaks:{series:number;step:number;text:string;side:'top'|'left'}[];caption:string}
 /** One map for every route. `second` is the route that plays after the first. */
 |{type:'routes';unit:string;stops:JourneyStop[];routes:{label:string;series:number;note:string;stops:string[]}[];second:number;alt:string;caption:string}
 /** What exists beside what does not. */
 |{type:'ledger';items:{label:string;value:string;text:string;missing?:boolean}[]}
 /** A scene made for one project only. It lives in that project's folder and loads with it. */
 |{type:'project';id:string;Scene:ComponentType};
export type SceneOf<T extends Evidence['type']>=Extract<Evidence,{type:T}>;
/** The illustrated story format (Phase 10.8): text, pictures by id, diagrams by name, and approved scenes placed between them. */
export interface StoryPicture{w:number;h:number;small:boolean;alt:string;kind:'desktop'|'tablet'|'mobile'|'dialog'}
export interface StoryFigure{k:'fig';layout:'full'|'wide'|'narrow'|'stack'|'grid'|'tiles'|'strip'|'devices'|'split'|'duo'|'trio'|'sequence';items:{id:string;label?:string}[];caption:string;wide?:'first';phone?:'last'}
export type StoryBlock=
 |{k:'lead'|'p'|'h';text:string}
 |{k:'list';items:string[]}
 |StoryFigure
 |{k:'dia';name:string;caption:string}
 |{k:'ann';id:string;marks:[number,number,number,number,number,string,string][];caption:string}
 |{k:'profile';rows:[string,string][]}
 |{k:'stats';items:{v:string;l:string}[];note?:string}
 |{k:'cards'|'story';items?:{t:string;x:string}[];rows?:{t:string;x:string}[]}
 |{k:'table';head:string[];rows:string[][]}
 |{k:'exp';n:string;title:string;line:string}
 |{k:'decision';n:string;title:string;rows:{t:string;x:string}[];visual:StoryFigure|{k:'scene';scene:Evidence}}
 |{k:'finding';n:string;title:string;text:string[];next:string}
 |{k:'ledger';cols:{t:string;items:string[]}[]}
 |{k:'demo'}|{k:'close'}
 |{k:'scene';scene:Evidence};
export interface StoryChapter{id:string;n:string;nav:string;title:string;tone:string;blocks:StoryBlock[]}
/** Where a story's files are: the picture address for an id, and the drawing for a diagram (generated from fixed text, never from visitor input). */
export interface StoryFiles{picture:(id:string,small?:boolean)=>string;drawing:(name:string,version:'wide'|'tall')=>Promise<string>}
export interface StoryData{
 pictures:Record<string,StoryPicture>;demo:{title:string;journeys:{t:string;steps:{id:string;text:string}[]}[]};diagrams:Record<string,{title:string;wide:number[];tall:number[]}>;
 /** Pictures shown whole whatever their height, because cropping would hide their point. */
 uncropped:string[];close:{/** The last words of the study. A line break is kept. */statement:string;label:string;title:string};
 /** Loaded apart from the page, so the opening never waits for the pictures. */
 files:()=>Promise<{files:StoryFiles}>;
}
/** A live prototype (Phase 10.9): its file, its devices, and the starting screen of each journey on each device. */
export interface PrototypeDevice{kind:'desktop'|'tablet'|'mobile';label:string;width:number;height:number;page:string}
export interface PrototypeJourney{id:string;label:string;text:string;/** The devices it was designed for; every device when absent. */devices?:PrototypeDevice['kind'][];/** Its screen size, when it differs from the device's. */size?:{width:number;height:number};start:Record<PrototypeDevice['kind'],{node:string;poster:string;alt:string}>}
export interface PrototypeConfig{
 fileKey:string;/** Figma asks every embedding site to name itself. */embedHost:string;title:string;
 label:string;heading:string;copy:string;launch:string;note:string;/** The one notice about the data, beside the launch button. */notice:string;hint:string;/** Link to the still walkthrough, when the story has one. */still?:string;/** Shown in the window, instead of asking Figma, while a project has no shared file yet. */waiting?:string;
 devices:PrototypeDevice[];journeys:PrototypeJourney[];
}
export interface CaseStudySection{
 id:string;nav:string;chapter:NarrativeChapter;
 /** When present, the section is told in the illustrated story format instead of narrative blocks. */
 story?:StoryChapter;
 /** Evidence by the subheading it follows; `end` places it after the last paragraph. */
 visuals?:Record<string,Evidence>;
 /** Shows the chapter as an ordered plan, with how each step would be judged. */
 plan?:{label:string;items:string[]};
}
export interface CaseStudy{
 id:string;index:string;title:string;headingLines:string[];summary:string;/** Opens the text, above the first chapter. */intro?:string;role:string;platform:string;
 /** Colour of the homepage photograph, so the opening continues from the project card. */
 field:{base:string;light:string};
 opening:{Experience?:ComponentType<{children?:ReactNode}>;context:string;statement:string;devices:ViewportImage[];disclosure:string;
  /** The label of the link that skips to the first chapter; "Read the case study" when not given. */
  action?:string;
  /** A project's own opening stage and its description, in place of the shared devices. */
  picture?:string;stage?:()=>Promise<typeof import('../components/case-study/createDeviceStage').createDeviceStage>;
  /** A project's own choreography of the title, field and caption. Progress stays at 0 with reduced motion or without WebGL, so the title shows. */
  frame?:(progress:number)=>import('../components/case-study/openingTimeline').OpeningFrame};
 sections:CaseStudySection[];
 /** Pictures, diagrams and walkthroughs shared by every story section. */
 storyData?:StoryData;
 /** The interactive prototype, shown before the section named here. */
 prototype?:{before:string;config:PrototypeConfig};
}
/** Development-only review notes. Never imported by a production build. */
export interface InternalReview{confirm:Record<string,string>;notes:Record<string,string[]>;approval:string[];}
export interface LoadedCaseStudy{study:CaseStudy;internal?:InternalReview}
