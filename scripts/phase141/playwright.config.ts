import {defineConfig} from '@playwright/test';
import {resolve} from 'node:path';
import base from '../../playwright.config';
export default defineConfig({...base,testDir:resolve('tests'),outputDir:resolve('../../artifacts/phase141-browser-results'),workers:1,use:{...base.use,launchOptions:process.platform==='win32'?{args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']}:undefined}});
