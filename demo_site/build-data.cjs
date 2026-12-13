const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const models=['nocot','cot','coconut'];
const lists=Object.fromEntries(models.map(m=>[m,read('results/predictions_'+m+'.jsonl').trim().split(/\r?\n/).map(JSON.parse)]));
const maps=Object.fromEntries(models.map(m=>[m,new Map(lists[m].map(x=>[x.id,x]))]));
for(const m of models){assert.equal(lists[m].length,500);assert.equal(maps[m].size,500);}
const original={window:{}};vm.runInNewContext(read('demo_site/data.js'),original);const demo=original.window.DEMO_DATA;
const translations=new Map(Object.values(demo.samples).flat().map(x=>[x.id,x]));
const samples=lists.cot.map(x=>{const predictions={};for(const m of models){const y=maps[m].get(x.id);assert.ok(y);assert.equal(y.question,x.question);assert.equal(y.gold,x.gold);assert.equal(y.gold_cot,x.gold_cot);assert.equal(typeof y.correct,'boolean');predictions[m]={answer:y.pred_answer,correct:y.correct,raw:y.raw_output,tokens:y.num_generated_tokens,latent:y.num_latent_steps,error:y.error};}
const t=translations.get(x.id);return {id:x.id,question:x.question,gold:x.gold,goldSteps:x.gold_cot.split(/\r?\n/).filter(Boolean),vi:t?.question_vi??null,goldVi:t?.gold_vi??null,predictions};});
const summary={};for(const m of models){const a=samples.map(s=>s.predictions[m]);summary[m]={correct:a.filter(p=>p.correct).length,avgTokens:a.reduce((n,p)=>n+p.tokens,0)/a.length,avgLatent:a.reduce((n,p)=>n+p.latent,0)/a.length};assert.equal(summary[m].correct,demo.methods[m].correct);}
const config=JSON.parse(read('results/run_config_extract.json'));const csv=read('results/summary.csv').trim().split(/\r?\n/).slice(1).map(l=>l.split(',')).filter(r=>r[0].startsWith('budget_'));for(const r of csv){Object.assign(summary[r[1]],{vramMB:Number(r[9]),samplesPerSec:Number(r[10]),seconds:Number(r[11])});}
const payload={meta:demo.meta,table:demo.table,summary,samples,examples:demo.examples,prompt:demo.prompt_example,stages:config.coconut_stage_epoch_counts};
fs.writeFileSync(path.join(__dirname,'research-data.js'),'window.RESEARCH_DATA = '+JSON.stringify(payload).replace(/</g,'\\u003c')+';\n');
console.log('Validated '+samples.length+' paired IDs; correct counts '+models.map(m=>summary[m].correct).join(', '));