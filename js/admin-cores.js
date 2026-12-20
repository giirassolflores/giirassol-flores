/* Atualiza os códigos exibidos abaixo dos seletores de cor. A gravação e as paletas usam as funções principais do painel. */
(function(){
 const colorIds=["themeBg","themeHeader","themeSurface","themePrimary","themeDetails","themeText","themeSecondary","themeAccent"];
 window.updateThemeColorLabels=function(){
  colorIds.forEach(id=>{
   const input=document.getElementById(id);
   const label=document.querySelector('[data-color-for="'+id+'"]');
   if(input&&label)label.textContent=input.value.toUpperCase();
  });
 };
 colorIds.forEach(id=>{
  const input=document.getElementById(id);
  if(input){
   input.addEventListener("input",window.updateThemeColorLabels);
   input.addEventListener("change",window.updateThemeColorLabels);
  }
 });
 window.updateThemeColorLabels();
})();
