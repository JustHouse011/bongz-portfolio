import {site} from './site';
let remembered=false;
/** Storage is optional; the in-memory fallback lasts only for this page session. */
export function hasSeenIntro(){try{return remembered||sessionStorage.getItem(site.introSessionKey)==='1'}catch{return remembered}}
export function rememberIntro(){remembered=true;try{sessionStorage.setItem(site.introSessionKey,'1')}catch{/* Browsing remains functional when storage is blocked. */}}
