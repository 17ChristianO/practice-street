const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const lines=html.match(/<script id="coach-lines" type="application\/json">([\s\S]*?)<\/script>/)[1];
const short=html.match(/<script id="coach-short" type="application\/json">([\s\S]*?)<\/script>/)[1];
const nodes=new Map(), timers=[];let fields=[];
function node(id){if(!nodes.has(id))nodes.set(id,{id,hidden:false,value:'',checked:false,type:'text',textContent:id==='coach-lines'?lines:id==='coach-short'?short:'',innerHTML:'',classList:{add(){},remove(){},toggle(){}},querySelector:s=>node(s.slice(1)),querySelectorAll:()=>[],addEventListener(){},setAttribute(){},remove(){},focus(){},scrollIntoView(){},dispatchEvent(){},before(){},appendChild(){},contains:el=>fields.includes(el)});return nodes.get(id)}
const site=node('site');site.querySelectorAll=()=>fields;
const document={getElementById:node,querySelector:s=>node(s.replace(/^#/,'')),querySelectorAll:()=>[],createElement:()=>node('nav'),addEventListener(){},documentElement:{style:{setProperty(){}}},body:{appendChild(){}}};
let code=html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
code=code.replace('  render();\n  if ("speechSynthesis"',`  globalThis.api = {go, captureStep, restoreStep, render, later, wipeAll, screens, get state(){return S}, get history(){return stepHistory}, get start(){return stepStart}};\n  if ("speechSynthesis"`);
const ctx={document,window:{scrollTo(){}},structuredClone,Event:class{constructor(type){this.type=type}},fetch:async()=>({ok:false}),setTimeout:fn=>(timers.push(fn),timers.length),clearTimeout(){},setInterval(){},console,URL};
vm.createContext(ctx);vm.runInContext(code,ctx);const a=ctx.api;
for(const k of Object.keys(a.screens))a.screens[k]=()=>{};
function test(name,fn){fn();console.log('PASS',name)}
a.render();
test('Back preserves previous form values and earlier task state',()=>{
 a.go('gp_form');a.state.user.name='Pat Taylor';const f=node('f-name');f.value='Practice Person';fields=[f];a.go('gp_code');fields=[];f.value='';fields=[f];a.restoreStep(a.history.pop());assert.equal(a.state.screen,'gp_form');assert.equal(f.value,'Practice Person');assert.equal(a.state.user.name,'Pat Taylor');fields=[];
});
test('Retry resets current quiz without erasing earlier work or counting points twice',()=>{
 a.go('bank');a.state.bankIdx=2;a.state.bankScore=1;a.state.badges.add('account');a.render();a.state.bankScore++;a.state.bankAnswered=true;a.state.stats.slips.push('test');a.restoreStep(a.captureStep(),true);assert.equal(a.state.bankIdx,2);assert.equal(a.state.bankScore,1);assert.equal(a.state.bankAnswered,false);assert(a.state.badges.has('account'));assert.equal(a.state.stats.slips.length,1);
});
test('Back from the next quiz question restores the prior unanswered question',()=>{
 a.state.bankScore++;a.state.bankAnswered=true;const previous=a.captureStep();a.state.bankIdx++;a.state.bankAnswered=false;a.go('bank',previous);a.restoreStep(a.history.pop());assert.equal(a.state.bankIdx,2);assert.equal(a.state.bankScore,1);assert.equal(a.state.bankAnswered,false);
});
test('Leaving or retrying a screen invalidates delayed messages',()=>{
 let calls=0;a.later(()=>calls++,900);a.render();timers.pop()();assert.equal(calls,0);a.later(()=>calls++,900);timers.pop()();assert.equal(calls,1);
});
test('GP scam exercise clears old clues on replay',()=>{
 a.state.clues.add('urgent');a.state.scamAnswered=true;a.go('gp_scam');assert.equal(a.state.clues.size,0);assert.equal(a.state.scamAnswered,false);
});
test('Wipe removes history and all saved practice data',()=>{
 a.go('gp_code');assert(a.history.length);a.wipeAll();assert.equal(a.history.length,0);assert.equal(a.state.screen,'wiped');assert.equal(a.start.user.name,undefined);assert.equal(a.start.badges.size,0);
});

test('Help Point Back restores the previous question',()=>{
 a.go('help');const previous=a.captureStep();a.state.helpIdx++;a.go('help',previous);a.restoreStep(a.history.pop());assert.equal(a.state.helpIdx,0);assert.equal(a.state.screen,'help');
});
