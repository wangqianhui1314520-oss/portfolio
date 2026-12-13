const fs = require("node:fs"), assert = require("node:assert/strict");
const mode = process.argv[2];
assert.ok(['TEM3','TEM4'].includes(mode));
for(const path of ['zh/','en/','','immersive.']){
 const home=fs.readFileSync('docs/'+(path==='immersive.'?path+'html':path+'index.html'),'utf8');
 const locale=path==='en/'?'en':'zh';
 assert.ok(home.includes('id="startOpening"')&&home.includes('id="t3-stage"'));
 if(mode==='TEM3'){
   assert.ok(!home.includes('id="t4-gallery"'));
   assert.equal((home.match(/data-t3-item="/g)||[]).length,3);
 }else{
   assert.ok(home.includes('id="t4-gallery"')&&home.includes('id="works"')&&home.includes('id="lab"'));
   let ids=[...home.matchAll(/data-t4-id="([^"]+)"/g)].map(m=>m[1]);
   assert.equal(ids.length,14);
   assert.equal(new Set(ids).size,14);
   for(const id of ids){
      const rel='/'+locale+'/work/'+id+'/';
      assert.ok(home.includes('href="'+rel+'"') && fs.existsSync('docs'+rel+'index.html'));
   }
 }
}
console.log(mode+' 4/4 ('+(mode==='TEM4'?14:3)+' cards)');
