"use strict";
const $ = (id) => document.getElementById(id);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const effects = $("effects");
const colors = ["#b42c48", "#de7a8d", "#5a7da7", "#efc493", "#f8e6cf"];
let pending = [];
function later(callback, ms) {
  const id = setTimeout(() => { pending = pending.filter(item => item !== id); callback(); }, ms);
  pending.push(id);
  return id;
}
function clearTransient() {
  pending.forEach(clearTimeout); pending = []; effects.replaceChildren();
}
function shimmerOrigin(el) {
  const box = el.getBoundingClientRect();
  return [box.left + box.width / 2, box.top + box.height / 2];
}
function addParticle(kind, x, y, i, text = "") {
  if (effects.children.length >= 110) return;
  const p = document.createElement("span");
  p.className = "particle " + kind;
  p.textContent = text;
  p.style.setProperty("--x", x + "px"); p.style.setProperty("--y", y + "px");
  p.style.setProperty("--dx", (Math.random() * 220 - 110) + "px");
  p.style.setProperty("--dy", (-45 - Math.random() * 155) + "px");
  p.style.setProperty("--rot", (Math.random() * 320 - 160) + "deg");
  p.style.setProperty("--c", colors[i % colors.length]);
  p.style.setProperty("--s", (12 + Math.random()*21) + "px");
  const duration = kind === "petal" ? 2200 + Math.random()*1600 : kind === "confetti" ? 1300 + Math.random()*1300 : 700 + Math.random()*850;
  p.style.setProperty("--d", duration+"ms");
  p.style.animationDelay = Math.random() * 150 + "ms";
  effects.append(p);
  const remove = () => { if(p.isConnected) p.remove(); };
  p.addEventListener("animationend", remove, {once:true});
  later(remove,duration+400);
}
function burst(el, count=15, icon="♥", kind="heart") {
  if(reduced.matches) return;
  const [x,y] = shimmerOrigin(el);
  for(let i=0;i<count;i++) addParticle(kind,x + Math.random()*30-15,y,i,icon);
}
function rain(kind, count) {
  if(reduced.matches) return;
  for(let i=0;i<count;i++) addParticle(kind, Math.random()*innerWidth, -30 - Math.random()*160, i);
}
function showScene(id, focusId) {
  ["inicio","cat-surprise","quiz","celebration","album"].forEach(name => { $(name).hidden = name !== id; });
  window.scrollTo({ top: 0, behavior:"instant" });
  if (focusId) $(focusId).focus({preventScroll:true});
}
const questions = [
  {question:"Você me ama?", options:["Sim","Não"], correct:0, messages:["Eu também te amo! ❤️","Tudo bem. Você pode tentar novamente ou continuar."]},
  {question:"Qual é a diferença de nascimento em dias?", options:["178 dias","176 dias"], correct:1, messages:["Quase! São dois dias a mais.","Isso! 176 dias. ♡"]},
  {question:"O Theo é bom?", options:["Sim","Não"], correct:1, messages:["Bom? Ele é o melhor!","Ele não é só bom, ele é o melhor!"]}
];
let quizIndex=0, answerLocked=false;
function actionButton(label, css, callback) {
  const button=document.createElement("button");
  button.type="button"; button.textContent=label; button.className=css; button.addEventListener("click",callback);
  return button;
}
function renderQuestion(index, focus=true) {
  quizIndex=index; answerLocked=false;
  const q=questions[index];
  $("question-index").textContent = (index+1)+" de "+questions.length;
  $("progress-fill").style.width = ((index+1)/questions.length*100)+"%";
  $("progress-track").setAttribute("aria-valuenow",String(index+1));
  $("question").textContent=q.question;
  $("feedback").textContent="";
  $("quiz-actions").replaceChildren();
  $("answers").replaceChildren(...q.options.map((label,i) => actionButton(label,"answer",()=>answer(i))));
  if(focus) $("question").focus({preventScroll:true});
}
function answer(index) {
  if(answerLocked) return;
  answerLocked=true;
  const q=questions[quizIndex], correct=index===q.correct;
  [...$("answers").children].forEach((btn,i)=>{btn.disabled=true;if(i===index)btn.classList.add(correct?"good":"try");});
  $("feedback").textContent=q.messages[index];
  if(correct || quizIndex===2) burst($("feedback"),18);
  const advance=()=> {
    if(quizIndex+1 < questions.length) renderQuestion(quizIndex+1);
    else { showScene("celebration","celebration-title"); rain("confetti",44); burst($("celebration-title"),25); }
  };
  if(correct || quizIndex===2) $("quiz-actions").append(actionButton(quizIndex===2?"Ver nossa história":"Continuar","primary",advance));
  else {
    $("quiz-actions").append(actionButton("Tentar novamente","primary",()=>renderQuestion(quizIndex)));
    if(quizIndex===0) $("quiz-actions").append(actionButton("Continuar","secondary",advance));
  }
  $("quiz-actions").querySelector("button")?.focus({preventScroll:true});
}
$("open-letter").addEventListener("click", ()=>{
  if($("open-letter").disabled) return;
  $("open-letter").disabled=true;
  $("open-letter").classList.add("opening");
  burst($("open-letter"),24);
  later(()=>{showScene("cat-surprise","cat-title");burst($("cat-title"),22);},reduced.matches?10:1750);
});
$("cat-continue").addEventListener("click",()=>{renderQuestion(0,false);showScene("quiz","quiz-title");});
function abrirAlbum(){showScene("album","album-title");burst($("album-title"),24);updateClock();}
$("unlock").addEventListener("click",abrirAlbum);
$("skip-quiz").addEventListener("click",abrirAlbum);
$("join-hearts").addEventListener("click",()=>{
  const button=$("join-hearts"), joined=button.getAttribute("aria-pressed")==="true";
  button.setAttribute("aria-pressed",String(!joined));
  $("heart-caption").textContent=joined?"Toque para unir os corações.":"Vermelho + azul = roxo. Theo e Neonio, juntos! 💜";
  if(!joined && !reduced.matches) {
    later(()=>{if(button.getAttribute("aria-pressed")==="true"){
      const purple=button.querySelector(".purple-heart");
      const [x,y]=shimmerOrigin(purple || button);
      for(let i=0;i<15;i++) addParticle("heart",x,y,i,"💜");
    }},630);
  }
});
$("petals").addEventListener("click",()=>{if(reduced.matches) showMessage("Uma chuva de pétalas para nós. ♡"); else rain("petal",32);});
$$(".sparkle-star").forEach(btn=>btn.addEventListener("click",()=>{btn.classList.toggle("lit");burst(btn,13,"✦");}));
$$(".pet-card").forEach(btn=>btn.addEventListener("click",()=>{
  btn.classList.remove("active"); void btn.offsetWidth; btn.classList.add("active");
  $("pet-caption").textContent=btn.dataset.pet+" deixou um rastro de patinhas! ♡";
  burst(btn,17,"🐾","paw");
}));
$$(".map-card").forEach(btn=>btn.addEventListener("click",()=>{
  $$(".map-card").forEach(card=>card.classList.toggle("selected",card===btn));
  $("map-caption").textContent=btn.dataset.message;burst(btn,16,"✦");
}));
$("open-poem").addEventListener("click",()=>{
  $("poem-closed").hidden=true; $("poem-content").hidden=false;
  $("poem-content").setAttribute("tabindex","-1"); $("poem-content").focus({preventScroll:true});
});
let lastDialogTrigger=null;
function openDialog(dialog){
  lastDialogTrigger=document.activeElement;
  if(typeof dialog.showModal === "function") dialog.showModal(); else dialog.setAttribute("open","");
  dialog.querySelector(".modal-close").focus();
}
function closeDialog(dialog){
  if(typeof dialog.close==="function") dialog.close(); else {dialog.removeAttribute("open");lastDialogTrigger?.focus();}
}
$$("dialog").forEach(d=>{
  d.addEventListener("click",event=>{if(event.target===d){const r=d.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closeDialog(d);}});
  d.addEventListener("close",()=>{lastDialogTrigger?.focus({preventScroll:true});lastDialogTrigger=null;});
  d.querySelectorAll("[data-close]").forEach(btn=>btn.addEventListener("click",()=>closeDialog(d)));
});
$$(".polaroid, .map-card[data-photo]").forEach(btn=>btn.addEventListener("click",()=>{
  $("large-photo").src=btn.dataset.photo;
  $("large-photo").alt=btn.querySelector("img").alt;
  $("photo-caption").textContent=btn.dataset.caption;
  openDialog($("photo-modal"));
}));
function showMessage(message) {
  $("secret-message").textContent=message;
  openDialog($("message-modal"));
}
$$(".secret-trigger").forEach(btn=>btn.addEventListener("click",()=>{burst(btn,12);showMessage(btn.dataset.message);}));
$("secret-key").addEventListener("click",()=>{burst($("secret-key"),15,"✧");showMessage("Você encontrou a chave! Ela abre o nosso cantinho de lembranças. ♡");});
$("gift").addEventListener("click",()=>{
  $("gift").setAttribute("aria-expanded","true");
  $("gift-caption").textContent="Feliz dois meses juntos!";
  burst($("gift"),20);rain("confetti",30);
  showMessage("Feliz dois meses juntos!");
});
$("restart").addEventListener("click",()=>{
  clearTransient();
  $("open-letter").classList.remove("opening"); $("open-letter").disabled=false;
  $("join-hearts").setAttribute("aria-pressed","false");$("heart-caption").textContent="Toque para unir os corações.";
  $("poem-closed").hidden=false;$("poem-content").hidden=true;
  $("gift").setAttribute("aria-expanded","false");$("gift-caption").textContent="Mais uma surpresa...";
  $("pet-caption").textContent="Toque em uma patinha.";
  $("map-caption").textContent="Toque em um mapa para ampliar.";$$(".map-card.selected").forEach(el=>el.classList.remove("selected"));
  $$(".pet-card.active,.sparkle-star.lit").forEach(el=>el.classList.remove("active","lit"));
  renderQuestion(0,false);showScene("inicio");$("open-letter").focus({preventScroll:true});
});
function buildStars() {
  const root=$("night-stars");
  for(let i=0;i<66;i++){
    const s=document.createElement("span");s.className="night-star";s.setAttribute("aria-hidden","true");s.style.left=((i*41.137+7)%100)+"%";s.style.top=((i*17.7+2)%100)+"%";
    s.style.setProperty("--size",(i%4===0?2.8:1.6)+"px");
    s.style.setProperty("--speed",(2+i%5)+"s");s.style.setProperty("--delay",(-i%5)+"s");
    root.append(s);
  }
  [[8,17],[87,26],[6,68],[88,78]].forEach(([x,y])=>{
    const star=document.createElement("button");star.className="night-star interactive sparkle-star";star.textContent="✧";star.setAttribute("aria-label","Acender uma estrela do céu");star.style.left=x+"%";star.style.top=y+"%";star.style.setProperty("--speed","3s");star.style.setProperty("--delay","0s");
    star.addEventListener("click",()=>{star.classList.toggle("lit");burst(star,10,"✦");});root.append(star);
  });
}
buildStars();
// Converte o horário civil do início do namoro para o instante correspondente ao fuso escolhido.
const config = window.ALBUM_CONFIG;
let dateFormatter;
try { dateFormatter = new Intl.DateTimeFormat("en-CA", {timeZone:config.timeZone, year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}); }
catch { dateFormatter = new Intl.DateTimeFormat("en-CA", {timeZone:"America/Sao_Paulo", year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}); }
const activeZone=dateFormatter.resolvedOptions().timeZone;
function localParts(epoch) {const out={};dateFormatter.formatToParts(new Date(epoch)).forEach(p=>{if(p.type!=="literal")out[p.type]=Number(p.value);});return out;}
function nominal(p) { return Date.UTC(p.year,p.month-1,p.day,p.hour||0,p.minute||0,p.second||0); }
function civilToEpoch(p) {
  const target=nominal(p); let estimate=target;
  for(let n=0;n<5;n++){const delta=target-nominal(localParts(estimate));if(delta===0)break;estimate+=delta;}
  return estimate;
}
const START=civilToEpoch(config.start);
function completedMonths(now) {
  if(now<START)return 0;
  const p=localParts(now), s=config.start;
  let months=(p.year-s.year)*12+p.month-s.month;
  const target=new Date(Date.UTC(s.year,s.month-1+months,1));
  const y=target.getUTCFullYear(),m=target.getUTCMonth()+1;
  const lastDay=new Date(Date.UTC(y,m,0)).getUTCDate();
  const anniversary=civilToEpoch({...s,year:y,month:m,day:Math.min(s.day,lastDay)});
  if(now<anniversary)months-=1;
  return Math.max(0,months);
}
const pad=n=>String(n).padStart(2,"0");
function updateClock(now=Date.now()){
  const seconds=Math.max(0,Math.floor((now-START)/1000));
  $("months").textContent=completedMonths(now);
  $("weeks").textContent=Math.floor(seconds/604800);
  $("days").textContent=Math.floor(seconds/86400);
  $("hours").textContent=pad(Math.floor(seconds%86400/3600));
  $("minutes").textContent=pad(Math.floor(seconds%3600/60));
  $("seconds").textContent=pad(seconds%60);
}
$("timezone-label").textContent="Fuso do início: "+activeZone;
updateClock();setInterval(updateClock,1000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)updateClock();});
