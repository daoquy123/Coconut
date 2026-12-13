const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path'),L=require('./logic');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'research-data.js'),'utf8'),ctx);
const d=ctx.window.RESEARCH_DATA;
assert.equal(d.samples.length,500);assert.equal(new Set(d.samples.map(s=>s.id)).size,500);
for(const [m,n] of [['nocot',313],['cot',347],['coconut',367]])assert.equal(d.samples.filter(s=>s.predictions[m].correct).length,n);
for(const [g,n] of Object.entries({both:257,coconut:110,cot:90,wrong:43}))assert.equal(d.samples.filter(s=>L.group(s)===g).length,n);
let valid=0;for(const s of d.samples){const a=L.parse(s.gold);assert.ok(a);if(L.pathTo(L.knowledge(s.question),a.from,a.to,a.kind))valid++;}
const s=d.samples.find(s=>s.id==='test-303');assert.ok(L.inspect(s).steps.some(x=>x.status==='unsupported'));assert.equal(s.predictions.cot.correct,true);
const k=L.knowledge('Bob is a cat. Every cat is an animal. Every animal is a thing.');assert.equal(L.pathTo(k,'bob','thing').length,3);assert.equal(L.pathTo(k,'bob','plant'),null);
console.log('PASS: 500 IDs, model totals, paired groups, inspector and BFS. Gold proof found: '+valid+'/500.');