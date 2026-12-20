import type {PrototypeConfig,PrototypeJourney} from '../types';
import {files} from './storyFiles';
/**
 * "eZiTransact Prototype": the shared Figma copy, which holds only the design system and the prototype. Anyone with the link can view it.
 * The private working file must never be named here.
 */
const shared={fileKey:'PqI7jDbFVO7fw6tRQDDr8c',page:'2220:52634'};
const desktop={width:1440,height:1024},signup={width:1920,height:1080};
const journey=(id:string,label:string,text:string,kind:'desktop'|'mobile',node:string,picture:string,alt:string,size?:PrototypeJourney['size']):PrototypeJourney=>({id,label,text,devices:[kind],size,start:{[kind]:{node,poster:files.picture(picture),alt}} as PrototypeJourney['start']});
export const prototype:PrototypeConfig={
 fileKey:shared.fileKey,embedHost:'portfolio',title:'eZiTransact merchant portal',
 label:'INTERACTIVE PROTOTYPE',heading:'Experience eZiTransact',
 copy:'Explore the merchant platform through an interactive product prototype. Navigate financial operations, transaction management and the wider merchant ecosystem.',
 launch:'Launch interactive prototype',note:'Explore the interactive product experience.',notice:'Interactive design prototype · Demonstration data',still:'See the still walkthrough',
 hint:'Select buttons, menu items and answers to move around. Forms need no typing.',
 devices:[{kind:'desktop',label:'Desktop',...desktop,page:shared.page},{kind:'mobile',label:'Phone',width:375,height:812,page:shared.page}],
 journeys:[
  journey('signup','Open an account','Say what you want, then sign up','desktop','2220:52945','welcome','the welcome page',signup),
  journey('epay','Apply for ePay','From the document list to the signature','desktop','2220:63918','dash','the dashboard',desktop),
  journey('express','Apply for eXpress','Choose a safe, then apply','desktop','2220:64484','menu','the dashboard',desktop),
  journey('send','Send money','R300, from panel to receipt to history','desktop','2220:92848','tr','the Transact page, with a balance of R24,200',desktop),
  journey('qr','Pay with QR','Scan, pay, and correct a wrong PIN','mobile','2220:96062','home','the phone home screen, with Scan in the centre'),
 ],
};
