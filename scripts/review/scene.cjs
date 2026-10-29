const { url, dir, browserOptions } = require('./config.cjs');
const {chromium}=require('playwright');
const fs=require('node:fs');
(async()=>{
 const results=[];
 for(const disabled of [false,true]){
  const browser=await chromium.launch({...browserOptions(),args:disabled?['--disable-webgl']:[]});
  const page=await browser.newPage({viewport:{width:1024,height:900}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.goto(url,{waitUntil:'networkidle'});
  if(!disabled){
   await page.waitForFunction(()=>{const c=document.querySelector('canvas[data-engine]');return c&&Number(c.closest('.transition-opacity')?.style.opacity)===1},{},{timeout:20000});
   const before=await page.screenshot();await page.waitForTimeout(700);const after=await page.screenshot();
   if(before.equals(after))throw new Error('3D scene did not change between frames');
  }
  const state=await page.evaluate(()=>({canvas:!!document.querySelector('canvas[data-engine]'),heading:document.querySelector('h1')?.textContent,landscape:!!document.querySelector('svg #fb-far'),pageOverflow:document.documentElement.scrollWidth>innerWidth}));
  if(disabled&&state.canvas)throw new Error('WebGL canvas mounted while WebGL disabled');
  if(errors.length)throw new Error(errors.join('\n'));
  results.push({webglDisabled:disabled,...state,errors});await browser.close();
 }
 fs.writeFileSync(require('node:path').join(dir, 'scene-check.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
