const fs=require('node:fs'),assert=require('node:assert/strict');
const mode=process.argv[2];
assert.ok(['TEM4','TEM5'].includes(mode));
for(const path of ['zh/index.html','en/index.html','index.html','immersive.html']){
 const home=fs.readFileSync('docs/'+path,'utf8');
 const lang=path.startsWith('en/')?'en':'zh';
 const ids=[...home.matchAll(/data-t4-id="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,14);
 assert.equal(ids.length,14);
 for(const id of ids)assert.ok(home.includes('href="/'+lang+'/work/'+id+'/"') && fs.existsSync('docs/'+lang+'/work/'+id+'/index.html'));
 assert.equal(home.includes('id="t5-orbit"'),mode==='TEM5');
 if(mode==='TEM5') assert.ok(['flux','sigil','spine','space','orbit'].every(n=>fs.existsSync('docs/assets/js/tem5-'+n+'.js')));
}
console.log(mode+' 4/4, 14 links, orbit='+(mode==='TEM5'?'on':'off'));
