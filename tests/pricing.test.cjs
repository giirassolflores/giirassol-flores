const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const html=readFileSync(join(__dirname,'..','js','catalogo.js'),'utf8');
const block=html.match(/let bouquetPriceRules=[\s\S]*?(?=function persist\(\))/);
assert.ok(block,'Funções de preço não encontradas');
const calculate=new Function('cart','products',block[0]+';return getCartPricing();');
const products=[
 {id:1,category:'Flores',available:true,price:''},
 {id:2,category:'Flores especiais',available:true,price:''},
 {id:3,category:'Adicionais',available:true,price:'20',promo_active:true,promo_price:15}
];
for(const [normal,special,expected] of [[0,0,0],[1,0,50],[6,0,165],[10,0,220],[20,0,380],[21,0,400],[30,0,580],[50,0,800],[0,3,130],[2,3,180],[0,1,60]]) {
 test(normal+' comuns + '+special+' especiais = R$ '+expected,()=>{
  assert.equal(calculate({1:normal,2:special},products).subtotal,expected);
 });
}
test('Acima de 50 flores não tem preço automático',()=>{const p=calculate({1:49,2:2,3:1},products);assert.equal(p.overLimit,true);assert.equal(p.subtotal,null);});
const approved=[50,75,100,125,150,165,180,195,205,220,240,255,270,285,300,315,330,350,365,380,400,420,440,460,480,500,520,540,560,580,590,600,615,625,635,645,655,670,680,690,700,710,725,735,745,755,765,780,790,800];
for(let n=1;n<=50;n++){test('Tabela aprovada: '+n+' flores',()=>{assert.equal(calculate({1:n},products).subtotal,approved[n-1]);assert.equal(calculate({2:n},products).subtotal,approved[n-1]+n*10);});}
test('Inclui adicionais promocionais',()=>assert.equal(calculate({1:2,2:1,3:2},products).subtotal,140));

test('A tabela pública de contingência coincide com cada preço aprovado',()=>{const page=readFileSync(join(__dirname,'..','prices.html'),'utf8');const amounts=[...page.matchAll(/<tr><td>\d+ flor(?:es)?<\/td><td>R\$ (\d+),00<\/td><\/tr>/g)].map(m=>Number(m[1]));assert.deepEqual(amounts,approved);});
