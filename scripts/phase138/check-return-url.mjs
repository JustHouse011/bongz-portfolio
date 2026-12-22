import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const source=readFileSync('C:/Users/Bongani Nombamba/Pictures/Qalo-CRM-demo/src/demo/demoSession.ts','utf8').split('export const portfolioUrl: string = ')[1];
const values=[undefined,'http://127.0.0.1:5197/','http://localhost:5173/','https://192.168.1.2/','https://[::1]/','https://evil.example/','https://bongz.co.za@evil.example/','https://bongz.co.za/work/enl-qalo-crm'];
for(const input of values){const expression=source.replaceAll('import.meta.env.VITE_PORTFOLIO_URL','input').replaceAll('import.meta.env.DEV','false');assert.equal(Function('input','return '+expression)(input),'https://bongz.co.za/work/enl-qalo-crm')}
console.log('8 production return URL cases passed');
