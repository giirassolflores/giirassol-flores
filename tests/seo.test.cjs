const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const base='https://giirassolflores.github.io/giirassol-flores/';
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
for(const name of ['index.html','prices.html','links.html'])test(name+' has unique canonical and description',()=>{
 const html=read(name); const url=base+(name==='index.html'?'':name);
 assert.equal([...html.matchAll(/rel="canonical"/g)].length,1);
 assert.ok(html.includes('rel="canonical" href="'+url+'"'));
 assert.equal([...html.matchAll(/name="description"/g)].length,1);
 assert.ok(html.includes('property="og:url" content="'+url+'"'));
});
for(const name of ['admin.html','acompanhar.html'])test(name+' requests no indexing',()=>assert.ok(read(name).includes('name="robots" content="noindex, nofollow"')));
test('sitemap contains only three public URLs',()=>assert.deepEqual([...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]),[base,base+'prices.html',base+'links.html']));
