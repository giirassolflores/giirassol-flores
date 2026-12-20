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
for(const [normal,special,expected] of [[0,0,0],[1,0,50],[6,0,175],[10,0,275],[20,0,525],[21,0,550],[0,3,130],[2,3,180],[0,1,60]]) {
 test(normal+' comuns + '+special+' especiais = R$ '+expected,()=>{
  assert.equal(calculate({1:normal,2:special},products).subtotal,expected);
 });
}
test('Inclui adicionais promocionais',()=>assert.equal(calculate({1:2,2:1,3:2},products).subtotal,140));
