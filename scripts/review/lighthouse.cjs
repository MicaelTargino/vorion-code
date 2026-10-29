const { url, dir, browserOptions } = require('./config.cjs');
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
(async()=>{
 const {default:lighthouse}=await import('lighthouse');
 const browser=await chromium.launch({...browserOptions(),args:['--remote-debugging-port=9222']});
 console.log('Browser ready:',(await (await fetch('http://127.0.0.1:9222/json/version')).json()).Browser);
 try {
 for (const mode of ['mobile','desktop']) {
  const flags={port:9222,logLevel:'error',output:['html','json'],onlyCategories:['performance','accessibility']};
  if(mode==='desktop')Object.assign(flags,{formFactor:'desktop',screenEmulation:{mobile:false,width:1350,height:940,deviceScaleFactor:1,disabled:false},throttling:{rttMs:40,throughputKbps:10240,cpuSlowdownMultiplier:1,requestLatencyMs:0,downloadThroughputKbps:0,uploadThroughputKbps:0}});
  console.log('Starting',mode);
  const result=await lighthouse(url,flags);
  const base=path.join(dir,'lighthouse-'+mode);
  fs.writeFileSync(base+'.html',result.report[0]);fs.writeFileSync(base+'.json',result.report[1]);
  const r=result.lhr;
  console.log(JSON.stringify({mode,version:r.lighthouseVersion,warnings:r.runWarnings,scores:Object.fromEntries(Object.entries(r.categories).map(([k,v])=>[k,v.score])),metrics:Object.fromEntries(['first-contentful-paint','largest-contentful-paint','speed-index','total-blocking-time','cumulative-layout-shift','interactive'].map(k=>[k,r.audits[k]?.displayValue])),issues:Object.values(r.audits).filter(a=>a.score!==null&&a.score<1).map(a=>({id:a.id,title:a.title,score:a.score,displayValue:a.displayValue}))},null,2));
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
