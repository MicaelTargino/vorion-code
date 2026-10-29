const { url, dir, browserOptions } = require('./config.cjs');
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
fs.mkdirSync(dir, { recursive: true });
const axe = require.resolve('axe-core/axe.js');
(async () => {
 const browser = await chromium.launch(browserOptions());
 const page = await browser.newPage({viewport:{width:1440,height:900}});
 const errors=[]; page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url,{waitUntil:'networkidle'});
 await page.evaluate(()=>document.fonts.ready);
 const layouts=[];
 for(const width of [320,360,390,640,768,1023,1024,1100,1280,1440]) {
  await page.setViewportSize({width,height:900});
  await page.waitForTimeout(400);
  layouts.push(await page.evaluate(()=>{
   const box=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,visible:!!e.getClientRects().length}};
   const header=document.querySelector('header');
   return {width:innerWidth,scrollWidth:document.documentElement.scrollWidth,header:box(header),logo:box(header.querySelector('a[aria-label]')),nav:box(header.querySelector('nav')),actions:box(header.querySelector('button[aria-controls]').parentElement),links:[...header.querySelectorAll('nav a')].map(e=>({text:e.textContent,box:box(e)}))};
  }));
  await page.screenshot({path:path.join(dir,`header-${width}.png`)});
 }
 await page.setViewportSize({width:390,height:844});
 await page.getByRole('button',{name:'Abrir menu'}).click();
 await page.locator('#menu-movel').waitFor({state:'visible'});
 await page.waitForTimeout(700);
 const menuOpen=await page.evaluate(()=>({expanded:document.querySelector('button[aria-controls]').getAttribute('aria-expanded'),focus:document.activeElement.textContent,overflow:document.documentElement.style.overflow,inert:[...document.querySelectorAll('main,footer')].map(e=>e.inert),menu:document.querySelector('#menu-movel').getBoundingClientRect().toJSON()}));
 await page.screenshot({path:path.join(dir,'menu-mobile.png')});
 await page.keyboard.press('Shift+Tab');
 const tabBack=await page.evaluate(()=>({tag:document.activeElement.tagName,label:document.activeElement.getAttribute('aria-label')}));
 await page.keyboard.press('Tab');
 const tabNext=await page.evaluate(()=>document.activeElement.textContent);
 await page.keyboard.press('Escape'); await page.waitForTimeout(400);
 const menuClosed=await page.evaluate(()=>({expanded:document.querySelector('button[aria-controls]').getAttribute('aria-expanded'),focus:document.activeElement.getAttribute('aria-label'),overflow:document.documentElement.style.overflow,inert:[...document.querySelectorAll('main,footer')].map(e=>e.inert)}));
 await page.getByRole('button',{name:'Abrir menu'}).click();
 await page.setViewportSize({width:1024,height:900}); await page.waitForTimeout(400);
 const resizeClosed=await page.evaluate(()=>({expanded:document.querySelector('button[aria-controls]').getAttribute('aria-expanded'),overflow:document.documentElement.style.overflow,focus:document.activeElement.outerHTML.slice(0,300)}));
 await page.addScriptTag({path:axe});
 const accessibility={};
 for(const width of [390,1024,1440]) {
  await page.setViewportSize({width,height:900});
  await page.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=700){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,120));}window.scrollTo(0,0)});
  await page.waitForTimeout(1000);
  accessibility[width]=await page.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']}});return {violations:r.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,help:v.help,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary,html:n.html}))})),incomplete:r.incomplete.map(v=>({id:v.id,nodes:v.nodes.length})),passes:r.passes.length}});
 }
 await page.setViewportSize({width:390,height:844});
 await page.getByRole('button',{name:'Abrir menu'}).click(); await page.waitForTimeout(500);
 accessibility.menu=await page.evaluate(async()=>{const r=await axe.run();return r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))});
 fs.writeFileSync(path.join(dir,'visual-accessibility.json'),JSON.stringify({layouts,menuOpen,tabBack,tabNext,menuClosed,resizeClosed,accessibility,errors},null,2));
 console.log(JSON.stringify({layouts:layouts.map(x=>({width:x.width,scrollWidth:x.scrollWidth,nav:x.nav,actions:x.actions})),menuOpen,tabBack,tabNext,menuClosed,resizeClosed,accessibility,errors},null,2));
 await browser.close();
})().catch(e=>{console.error(e);process.exitCode=1});
