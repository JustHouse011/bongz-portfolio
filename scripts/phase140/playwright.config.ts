import {defineConfig} from '@playwright/test';
import base from '../../playwright.config';
import {resolve} from 'node:path';
/** Same existing suites and assertions, with the native Windows GPU backend requested where available. */
export default defineConfig({...base,testDir:resolve('tests'),outputDir:resolve('artifacts/phase140-browser-results'),workers:1,use:{...base.use,launchOptions:process.platform==='win32'?{args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']}:undefined}});
