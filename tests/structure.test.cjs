const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
for(const file of ['index.html','admin.html','acompanhar.html','links.html','prices.html']){
 test(file+' usa arquivos de estilo e scripts existentes',()=>{
  const html=fs.readFileSync(path.join(root,file),'utf8');
  assert.ok(!/<style\b/i.test(html),'Estilo principal inline');
  const styles=[...html.matchAll(/<link\b[^>]*href="(\.\/css\/[^"]+)"[^>]*>/gi)];
  assert.equal(styles.length,1);
  for (const [,href] of styles)assert.ok(fs.readFileSync(path.join(root,href.split(/[?#]/,1)[0]),'utf8').length>0);
  const allScripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  const structured=allScripts.filter(([,attrs])=>/type="application\/ld\+json"/.test(attrs));
  for(const [,attrs,body] of structured){assert.ok(!/\bsrc=/.test(attrs));assert.ok(JSON.parse(body)['@context']);}
  const scripts=allScripts.filter(([,attrs])=>!/type="application\/ld\+json"/.test(attrs));
  assert.ok(scripts.length>=2);
  assert.ok(scripts[0][1].includes('@supabase/supabase-js@2.89.0'),'Versão SDK');
  for(const [,attrs,body] of scripts.slice(1)){
   assert.equal(body.trim(),'');
   const src=attrs.match(/src="(\.\/js\/[^"]+)"/);
   assert.ok(src,'Script local externo');
   new vm.Script(fs.readFileSync(path.join(root,src[1].split(/[?#]/,1)[0]),'utf8'),{filename:src[1]});
  }
 });
}
