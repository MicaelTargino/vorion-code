const { url, dir, browserOptions } = require('./config.cjs');
const {chromium}=require('playwright');const fs=require('node:fs');
(async()=>{
const results=[];
for(const mode of ['chrome','no-parallel-compile','reduced-motion','direct-contact','edge']){
 const browser=await chromium.launch(browserOptions(mode === 'edge'));
 const page=await browser.newPage({viewport:{width:1024,height:900},reducedMotion:mode==='reduced-motion'?'reduce':'no-preference'});
 const errors=[],failed=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)failed.push({url:r.url(),status:r.status()})});
 if(mode==='no-parallel-compile')await page.addInitScript(()=>{for(const type of [WebGLRenderingContext,WebGL2RenderingContext]){const original=type.prototype.getExtension;type.prototype.getExtension=function(name){return name==='KHR_parallel_shader_compile'?null:original.call(this,name)}}});
 await page.goto(new URL(mode === 'direct-contact' ? '#contato' : '', url).href,{waitUntil:'networkidle'});
 const ready=()=>page.waitForFunction(()=>{const c=document.querySelector('canvas[data-engine]');return c&&c.closest('.transition-opacity')?.style.opacity==='1'},{},{timeout:25000});
 await ready();
 await page.locator('#contato').scrollIntoViewIfNeeded();await page.waitForTimeout(700);
 await page.getByRole('button',{name:'Enviar mensagem'}).click();
 const validation=await page.locator('[aria-invalid=true]').count();
 if(validation!==4)throw new Error(mode+': invalid form did not identify four fields');
 await page.locator('#inicio').scrollIntoViewIfNeeded();await page.waitForTimeout(700);
 const missingAnchors=await page.evaluate(()=>[...document.querySelectorAll('a[href^="#"]')].map(e=>e.getAttribute('href').slice(1)).filter(id=>id&&!document.getElementById(id)));
 if(missingAnchors.length||errors.length||failed.length)throw new Error(JSON.stringify({mode,missingAnchors,errors,failed}));
 results.push({mode,sceneReady:true,validationFields:validation,missingAnchors,errors,failed});
 await browser.close();
}
fs.writeFileSync(require('node:path').join(dir, 'browser-checks.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
