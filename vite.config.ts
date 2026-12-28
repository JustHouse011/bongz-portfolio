import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { crmPublication } from './scripts/vite-crm-publication.mjs';
// Absolute project-local exclusions keep nested review worktrees observable.
const watchRoot=decodeURIComponent(new URL('.',import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:\/)/,'');
// VITE_PUBLISH_ENL_QALO_CRM=true publishes the eNL × Qalo CRM case study (Phase 13.8). Off unless the owner approves.
// `define` makes the switch a build-time constant: with it off, the bundler removes the study, its text and its pictures.
export default defineConfig(({mode})=>{const publishCrm=loadEnv(mode,'.','VITE_').VITE_PUBLISH_ENL_QALO_CRM==='true';return {define:{__PUBLISH_ENL_QALO_CRM__:JSON.stringify(publishCrm)},plugins:[react(),crmPublication(publishCrm)],server:{watch:{ignored:[...['artifacts','checkpoints','test-results','playwright-report','recordings'].map(dir=>`${watchRoot}${dir}/**`),'**/*.webm']}}};});
