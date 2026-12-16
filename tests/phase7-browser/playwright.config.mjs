import {defineConfig} from '@playwright/test';
const baseURL=process.env.PHASE7_BROWSER_URL??'http://127.0.0.1:3216';
if(new URL(baseURL).hostname!=='127.0.0.1')throw Error('Browser tests are restricted to local synthetic environments.');
export default defineConfig({testDir:'.',testMatch:'*.spec.mjs',workers:1,retries:0,timeout:60000,expect:{timeout:15000},reporter:[['list'],['html',{open:'never'}]],use:{baseURL,headless:true,trace:'off',screenshot:'off',video:'off',launchOptions:process.env.PHASE7_CHROME?{executablePath:process.env.PHASE7_CHROME}:{}}});
