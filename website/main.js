const root=document.documentElement;
const menuButton=document.querySelector(".menu-toggle");
const navigation=document.querySelector("#site-nav");
const themeButton=document.querySelector(".theme-toggle");

function setTheme(theme,persist=false){
  const value=theme==="light"?"light":"dark";
  root.dataset.theme=value;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content",value==="dark"?"#10110f":"#f5f6f1");
  themeButton?.setAttribute("aria-label",value==="dark"?"Ativar tema claro":"Ativar tema escuro");
  document.querySelectorAll(".brand-logo").forEach((logo)=>{
    logo.src=value==="dark"?"./assets/binlab-logo.svg":"./assets/binlab-logo-light.svg";
  });
  if(persist){try{localStorage.setItem("binlab-theme",value);}catch{/* Storage is optional. */}}
}
try{
  const saved=localStorage.getItem("binlab-theme");
  setTheme(saved==="light"||saved==="dark"?saved:root.dataset.theme);
}catch{setTheme(root.dataset.theme);}

menuButton?.addEventListener("click",()=>{
  const open=navigation?.classList.toggle("is-open")??false;
  menuButton.setAttribute("aria-expanded",String(open));
  menuButton.setAttribute("aria-label",open?"Fechar menu":"Abrir menu");
});
navigation?.querySelectorAll("a").forEach((link)=>link.addEventListener("click",()=>{
  navigation.classList.remove("is-open");
  menuButton?.setAttribute("aria-expanded","false");
}));
themeButton?.addEventListener("click",()=>setTheme(root.dataset.theme==="dark"?"light":"dark",true));
document.addEventListener("keydown",(event)=>{
  if(event.key==="Escape"&&navigation?.classList.contains("is-open")){
    navigation.classList.remove("is-open");
    menuButton?.setAttribute("aria-expanded","false");
    menuButton?.focus();
  }
});

const gateSelect=document.querySelector("#demo-gate");
const inputA=document.querySelector("#input-a");
const inputB=document.querySelector("#input-b");
const inputBWrap=document.querySelector("#input-b-wrap");
const output=document.querySelector("#demo-output");
const outputLabel=document.querySelector("#demo-output-label");
const truthBody=document.querySelector("#truth-body");
const truthBHead=document.querySelector("#truth-b-head");
const explanation=document.querySelector("#demo-explanation");
let a=1,b=0;
const gateDescriptions={
  AND:"AND retorna HIGH somente quando todas as entradas estão em HIGH.",
  OR:"OR retorna HIGH quando pelo menos uma entrada está em HIGH.",
  XOR:"XOR retorna HIGH quando as entradas são diferentes.",
  NAND:"NAND é a negação da operação AND.",
  NOR:"NOR é a negação da operação OR.",
  XNOR:"XNOR retorna HIGH quando as entradas são iguais.",
  NOT:"NOT inverte o nível lógico da única entrada."
};
function calculate(gate,x,y){
  if(gate==="NOT")return x?0:1;
  if(gate==="AND")return x&y;
  if(gate==="OR")return x|y;
  if(gate==="XOR")return x^y;
  if(gate==="NAND")return (x&y)^1;
  if(gate==="NOR")return (x|y)^1;
  return (x^y)^1;
}
function renderDemo(){
  if(!gateSelect||!inputA||!inputB||!output||!truthBody)return;
  const gate=gateSelect.value;
  const unary=gate==="NOT";
  const result=calculate(gate,a,b);
  inputA.textContent=a?"1 · HIGH":"0 · LOW";
  inputA.setAttribute("aria-pressed",String(Boolean(a)));
  inputB.textContent=b?"1 · HIGH":"0 · LOW";
  inputB.setAttribute("aria-pressed",String(Boolean(b)));
  if(inputBWrap)inputBWrap.hidden=unary;
  if(truthBHead)truthBHead.hidden=unary;
  output.textContent=String(result);
  if(outputLabel)outputLabel.textContent=result?"HIGH":"LOW";
  if(explanation)explanation.textContent=gateDescriptions[gate];
  const rows=unary?[[0,0],[1,0]]:[[0,0],[0,1],[1,0],[1,1]];
  truthBody.replaceChildren();
  rows.forEach(([x,y])=>{
    const tr=document.createElement("tr");
    if(x===a&&(unary||y===b))tr.className="current";
    [String(x),...(unary?[]:[String(y)]),String(calculate(gate,x,y))].forEach((value)=>{
      const td=document.createElement("td");
      td.textContent=value;
      tr.append(td);
    });
    truthBody.append(tr);
  });
}
gateSelect?.addEventListener("change",renderDemo);
inputA?.addEventListener("click",()=>{a^=1;renderDemo();});
inputB?.addEventListener("click",()=>{b^=1;renderDemo();});
renderDemo();
