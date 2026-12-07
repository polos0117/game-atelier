'use strict';
const assert=require('node:assert/strict'),{start}=require('./browser-harness.cjs');
(async()=>{const h=await start();try{
 const x=await h.open('prompt.html?game=minecraft&mode=form');try{
 const p=x.page;await p.waitForSelector('#world-wardrobe');const output=()=>p.locator('#prompt-output').inputValue();const base=await output();
 await p.selectOption('#world-wardrobe','auto');await p.waitForFunction(()=>document.querySelector('#prompt-output').value.includes('Construction and finish:'));const changed=await output();
 assert.equal(changed.replace(/\nConstruction and finish:[^\n]+/,''),base);
 await p.reload();await p.waitForSelector('#world-wardrobe');assert.equal(await output(),changed);
 await p.selectOption('#world-wardrobe','original');assert.equal(await output(),base);
 await p.selectOption('#world-wardrobe','auto');const pose=await p.locator('#pose option').evaluateAll(rows=>rows.find(r=>r.value)?.value);assert(pose);await p.selectOption('#pose',pose);
 assert(!JSON.parse(await p.evaluate(()=>localStorage.getItem('game_prompt_v1'))).cards.minecraft.worldWardrobe,'pose changes clear old held-equipment instructions');assert.deepEqual(x.errors,[]);
 console.log('PASS game wardrobe select, save, reload and reset');
 }finally{await x.close();}
}finally{await h.stop();}})().catch(e=>{console.error(e);process.exitCode=1;});
