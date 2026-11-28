// Rodar: npm install && npm test
const {test}=require("node:test");const assert=require("node:assert/strict");
const {JSDOM}=require("jsdom");const fs=require("fs"),path=require("path");
const HTML=fs.readFileSync(path.join(__dirname,"../www/index.html"),"utf8").replace(/<link[^>]*>/g,"");
const DATES={qua:"2026-11-11T12:00:00",seg:"2026-11-09T12:00:00",ter:"2026-11-10T12:00:00",qui:"2026-11-12T12:00:00",sab:"2026-11-14T12:00:00"};
const base=()=>({sets:[],xp:[],ch:{},found:{},pain:{},demo:false,fin:{},disc:{}});
const sets=(ex,days)=>days.map(d=>({id:ex+d,ex,w:20,r:8,rpe:null,warm:false,day:d,ts:Date.parse(d)}));
const D3=["2026-10-20","2026-10-22","2026-10-27"];
function W(dia,state,ls){const fixed=Date.parse(DATES[dia]);
 return new JSDOM(HTML,{runScripts:"dangerously",pretendToBeVisual:true,url:"https://x.test/",beforeParse(w){
  class FD extends w.Date{constructor(...a){a.length?super(...a):super(fixed)}static now(){return fixed}}w.Date=FD;
  w.localStorage.setItem("gymquest.v1",ls||JSON.stringify(Object.assign(base(),state||{})));}}).window}
const ev=(w,c)=>w.eval(c);
const find=w=>ev(w,"findDiscovery()");
const click=(w,sel)=>w.document.querySelector(sel).click();

test("A dia de peito: sugere supino com halteres, nunca agachamento búlgaro",()=>{
 const w=W("seg",{sets:sets("supino",D3)});const c=find(w);assert.equal(c.t,"sup_halt");assert.notEqual(c.t,"bulgaro");w.close()});
test("B dia de costas: barra fixa com justificativa",()=>{
 const w=W("ter",{sets:sets("puxada",D3)});const c=find(w);assert.equal(c.t,"barra");assert.match(c.why,/puxada vertical/);assert.equal(c.tipo,"similar");w.close()});
test("C dia de pernas: hack, nunca supino",()=>{
 const w=W("qua",{sets:sets("legpress",D3)});assert.equal(find(w).t,"hack");
 const w2=W("qua",{sets:sets("supino",D3)});assert.equal(find(w2),null);w.close();w2.close()});
test("D descanso: sem missão de treino, sem descoberta, XP intacto",()=>{
 const w=W("sab",{sets:sets("puxada",D3),xp:[{id:"x",amt:50,why:"t",at:1}]});
 assert.equal(ev(w,"mission().type"),"rest");assert.equal(find(w),null);assert.equal(ev(w,"xpTotal()"),50);
 assert.doesNotMatch(w.document.getElementById("app").textContent,/Aceitar desafio/);w.close()});
test("E já experimentado: barra com série real não é oferecida",()=>{
 const w=W("ter",{sets:sets("puxada",D3).concat(sets("barra",["2026-11-02"]))});assert.notEqual(find(w).t,"barra");w.close()});
test("F apenas visualizado: sem série, continua não experimentado",()=>{
 const w=W("ter",{sets:sets("puxada",D3)});assert.equal(ev(w,"tried('barra')"),false);
 ev(w,"tab='best';render()");assert.match(w.document.getElementById("app").textContent,/Barra fixa[\s\S]*?Desconhecido/);w.close()});
test("G dor: região afetada bloqueia descobertas do mesmo grupo",()=>{
 const w=W("ter",{sets:sets("puxada",D3),pain:{remada_c:true}});assert.equal(find(w),null);w.close()});
test("H recusa: XP igual e não reaparece de imediato",()=>{
 const w=W("ter",{sets:sets("puxada",D3),xp:[{id:"x",amt:50,why:"t",at:1}]});
 click(w,'[data-d="decline"]');assert.equal(ev(w,"xpTotal()"),50);assert.equal(ev(w,"D().barra.state"),"declined");
 assert.notEqual(find(w)&&find(w).t,"barra");w.close()});
test("I persistência: aceitar, fechar, reabrir",()=>{
 const w=W("ter",{sets:sets("puxada",D3)});click(w,'[data-d="accept"]');
 const ls=w.localStorage.getItem("gymquest.v1");w.close();
 const w2=W("ter",null,ls);assert.equal(ev(w2,"D().barra.state"),"accepted");assert.ok(ev(w2,"curPlan().some(x=>x[0]==='barra')"));
 assert.equal(ev(w2,"Object.keys(D()).length"),1);w2.close()});
test("J conclusão: série real desbloqueia, XP uma única vez, bestiário atualiza",()=>{
 const w=W("ter",{sets:sets("puxada",D3)});click(w,'[data-d="accept"]');
 w.document.getElementById("w-barra").value="0";w.document.getElementById("r-barra").value="3";click(w,'[data-save="barra"]');
 assert.equal(ev(w,"D().barra.state"),"unlocked");assert.equal(ev(w,"S.xp.filter(x=>x.id==='disc:barra').length"),1);
 w.document.getElementById("w-barra").value="0";w.document.getElementById("r-barra").value="3";click(w,'[data-save="barra"]');
 assert.equal(ev(w,"S.xp.filter(x=>x.id==='disc:barra').length"),1);
 ev(w,"award('disc:barra',30,'x');award('disc:barra',30,'x')");assert.equal(ev(w,"S.xp.filter(x=>x.id==='disc:barra').length"),1);
 ev(w,"tab='best';render()");assert.match(w.document.getElementById("app").textContent,/Barra fixa[\s\S]*?Desbloqueado/);w.close()});
test("K sem candidatos: não inventa, missão principal segue",()=>{
 const w=W("seg",{});assert.equal(find(w),null);assert.ok(["record","progression","consolidate","return"].includes(ev(w,"mission().type")));
 assert.doesNotMatch(w.document.getElementById("app").textContent,/Descoberta opcional/);w.close()});
test("L calendário alterado: descobertas seguem o plano, não o dia fixo",()=>{
 const w=W("seg",{sets:sets("supino",D3).concat(sets("legpress",D3))});assert.equal(find(w).t,"sup_halt");
 ev(w,"PLANS.seg.l=[['legpress',3,8,12],['agach',3,6,10]]");assert.equal(find(w).t,"hack");w.close()});
test("catálogo: relações válidas e classificadas",()=>{
 const w=W("seg",{});const r=ev(w,"REL.map(x=>[x[0],x[1],x[2],!!EX[x[0]],!!EX[x[1]],!!M[x[1]]])");
 assert.ok(r.length>=25);r.forEach(x=>{assert.ok(["variação","similar","complementar"].includes(x[2]));assert.ok(x[3]&&x[4]&&x[5])});w.close()});
test("séries: fecha o registro ao atingir o planejado; aquecimento não conta",()=>{
 const w=W("seg",{});const add=(r,warm)=>{w.document.getElementById("w-supino").value="20";w.document.getElementById("r-supino").value=String(r);w.document.getElementById("a-supino").checked=!!warm;click(w,'[data-save="supino"]')};
 ev(w,"tab='train';render()");const closed=()=>!!w.document.getElementById("w-supino").closest("[hidden]");
 add(8,true);add(8);add(7);assert.equal(closed(),false);assert.equal(ev(w,"S.sets.filter(s=>s.ex==='supino').length"),3);
 add(6);assert.equal(closed(),true);const n=ev(w,"S.sets.length");
 add(6);assert.equal(ev(w,"S.sets.length"),n);
 add(10,true);assert.equal(ev(w,"S.sets.length"),n+1);
 click(w,'[data-del="'+ev(w,"S.sets.filter(s=>!s.warm&&s.ex==='supino')[0].id")+'"]');assert.equal(closed(),false);w.close()});
test("sem botões de dor/RPE na interface de treino",()=>{
 const w=W("seg",{});ev(w,"tab='train';render()");const t=w.document.getElementById("app").textContent;
 assert.doesNotMatch(t,/RPE/);assert.doesNotMatch(t,/Dor/);w.close()});
test("missão conta automaticamente sem tocar em aceitar",()=>{
 const w=W("seg",{});ev(w,"tab='train';render()");
 w.document.getElementById("w-supino").value="20";w.document.getElementById("r-supino").value="8";click(w,'[data-save="supino"]');
 assert.equal(ev(w,"S.ch[TODAY]"),"done");assert.equal(ev(w,"S.xp.filter(x=>x.id.startsWith('ch:')).length"),1);w.close()});
test("descoberta conta ao registrar direto, sem aceitar",()=>{
 const w=W("ter",{sets:sets("puxada",D3)});ev(w,"tab='train';render()");
 w.document.getElementById("w-barra").value="0";w.document.getElementById("r-barra").value="2";click(w,'[data-save="barra"]');
 assert.equal(ev(w,"D().barra.state"),"unlocked");assert.equal(ev(w,"S.xp.filter(x=>x.id==='disc:barra').length"),1);w.close()});
test("calendário: dias treinados em verde, demais em cinza, navegação de mês",()=>{
 const w=W("qui",{sets:sets("supino",["2026-11-02","2026-11-09"]).concat([{id:"w",ex:"supino",w:1,r:1,rpe:null,warm:true,day:"2026-11-05",ts:1}]).concat(sets("supino",["2026-10-30"]))});
 ev(w,"tab='evo';render()");const q=s=>w.document.querySelectorAll(s);
 assert.equal(q(".cal b.on").length,2);assert.equal(q(".cal b").length,30);assert.equal(q(".cal b.cur").length,1);
 assert.equal(q(".cal b.fut").length,18);
 click(w,'[data-cal="-1"]');assert.equal(q(".cal b.on").length,1);assert.equal(q(".cal b").length,31);
 assert.ok(w.document.querySelector('[data-cal="1"]'));click(w,'[data-cal="1"]');assert.equal(q(".cal b.on").length,2);
 assert.ok(w.document.querySelector('[data-cal="1"]').disabled);w.close()});
const tick=()=>new Promise(r=>setTimeout(r,30));
test("exportar (Capacitor) e importar: ida e volta sem perda; HTML malicioso é limpo",async()=>{
 const w=W("qui",{sets:sets("supino",D3),xp:[{id:"a",amt:20,why:"Teste",at:1}],ch:{"2026-10-20":"done"}});
 let data,shared;w.Capacitor={Plugins:{Filesystem:{writeFile:async o=>{data=o.data;return{uri:"file:///"+o.path}}},Share:{share:async o=>{shared=o}}}};
 ev(w,"tab='prof';render()");click(w,'[data-act="export"]');await tick();
 assert.match(shared.files[0],/gymquest-backup-.*\.json/);const j=JSON.parse(data);assert.equal(j.sets.length,3);assert.equal(j.app,"gymquest");
 const bad=JSON.stringify({sets:j.sets.concat([{ex:"inexistente",day:"2026-10-20",w:1,r:1}]),xp:[{id:"x",amt:5,why:"<img src=x onerror=alert(1)>"}],ch:{},disc:{}});
 const imp=async txt=>{click(w,'[data-act="import"]');const i=w.document.querySelector('input[type=file]');
  Object.defineProperty(i,"files",{value:[new w.File([txt],"b.json")]});i.dispatchEvent(new w.Event("change"));await tick()};
 await imp(data);assert.match(w.document.getElementById("app").textContent,/Restaurar backup\?/);
 ev(w,"S.sets=[];S.xp=[]");click(w,'[data-act="import_ok"]');assert.equal(ev(w,"S.sets.length"),3);assert.equal(ev(w,"S.xp.length"),1);assert.equal(ev(w,"S.ch['2026-10-20']"),"done");
 await imp(bad);assert.equal(ev(w,"pendingImport._n"),1);click(w,'[data-act="import_ok"]');assert.doesNotMatch(ev(w,"JSON.stringify(S.xp)"),/</);
 await imp("{ruim");assert.equal(ev(w,"pendingImport"),null);w.close()});
test("calendário: mês, semestre, ano e desde o primeiro registro",()=>{
 const w=W("qui",{sets:sets("supino",["2026-11-02","2026-11-09","2026-10-30","2026-03-10","2025-12-05"])});
 ev(w,"tab='evo';render()");const q=s=>w.document.querySelectorAll(s),txt=()=>w.document.getElementById("app").textContent;
 click(w,'[data-calm="sem"]');assert.equal(q(".mg > div").length,6);assert.equal(q(".mm b.on").length,3);assert.match(txt(),/2º semestre 2026/);
 click(w,'[data-cal="-6"]');assert.match(txt(),/1º semestre 2026/);assert.equal(q(".mm b.on").length,1);assert.ok(!w.document.querySelector('[data-cal="6"]').disabled);
 click(w,'[data-calm="ano"]');assert.equal(q(".mg > div").length,12);assert.equal(q(".mm b.on").length,4);assert.match(txt(),/2026/);
 click(w,'[data-calm="tudo"]');assert.equal(q(".mg > div").length,12);assert.equal(q(".mm b.on").length,5);assert.match(txt(),/Desde 05\/12\/2025/);assert.equal(q("[data-cal]").length,0);
 click(w,'[data-calm="mes"]');assert.equal(q(".cal b").length,30);assert.equal(q(".cal b.on").length,2);w.close()});
test("backup de 17/11: importa limpo, 19 séries efetivas, 210 XP, sem card duplicado",async()=>{
 const txt=fs.readFileSync("/mnt/user-data/outputs/gymquest-backup-2026-11-17.json","utf8");
 const w=W("ter",{});const c=ev(w,"cleanBackup("+txt+")");assert.equal(c.sets.length,20);assert.equal(c._n,0);
 ev(w,"S=cleanBackup("+txt+");delete S._n;tab='train';render()");
 assert.equal(ev(w,"S.sets.filter(s=>!s.warm).length"),19);assert.equal(ev(w,"xpTotal()"),210);
 const t=[...w.document.querySelectorAll("#app h2")].filter(h=>h.textContent==="Rosca inclinada").length;assert.equal(t,1);w.close()});
const chg=(w,el,v)=>{el.value=v;el.dispatchEvent(new w.Event("change",{bubbles:true}))};
test("editor: adicionar exercício, mudar dia, persistir e recarregar",()=>{
 const w=W("seg",{});ev(w,"tab='plan';render()");click(w,'[data-pe="seg"]');
 chg(w,w.document.getElementById("p-add"),"rosca");assert.ok(ev(w,"PLANS.seg.l.some(e=>e[0]==='rosca')"));
 chg(w,w.document.querySelector('[data-px="ns"][data-i="0"]'),"4");assert.equal(ev(w,"PLANS.seg.l[0][1]"),4);
 chg(w,w.document.querySelector('[data-pf="wd"]'),"2");assert.equal(ev(w,"DOW[2]"),"seg");assert.equal(ev(w,"PLANS.ter.wd"),null);
 click(w,'[data-mv="1:-1"]');assert.equal(ev(w,"PLANS.seg.l[0][0]"),"inclinado");
 const ls=w.localStorage.getItem("gymquest.v1");w.close();
 const w2=W("ter",null,ls);assert.equal(ev(w2,"DOW[2]"),"seg");assert.equal(ev(w2,"PLANS.seg.l.length"),6);assert.equal(ev(w2,"PLANS.ter.wd"),null);w2.close()});
test("novo treino e exclusão em dois toques preservam o histórico",()=>{
 const w=W("seg",{sets:sets("supino",D3)});ev(w,"tab='plan';render()");click(w,'[data-pnew="1"]');assert.equal(ev(w,"Object.keys(PLANS).length"),6);
 click(w,'[data-pdel="1"]');assert.equal(ev(w,"Object.keys(PLANS).length"),6);click(w,'[data-pdel="1"]');assert.equal(ev(w,"Object.keys(PLANS).length"),5);
 assert.equal(ev(w,"S.sets.length"),3);w.close()});
test("exercício de cardio: criar, registrar como extra, calendário, sem recordes",()=>{
 const w=W("sab",{});ev(w,"tab='plan';render()");click(w,'[data-cxnew="1"]');
 w.document.getElementById("cx-n").value="Corrida";w.document.getElementById("cx-t").value="cardio";click(w,'[data-cxsave="1"]');
 const id=ev(w,"S.cx[0].id");assert.ok(ev(w,"EX['"+id+"'].cardio"));
 ev(w,"tab='train';render()");assert.match(w.document.getElementById("app").textContent,/Atividade extra/);
 chg(w,w.document.getElementById("x-ex"),id);w.document.getElementById("x-a").value="5";w.document.getElementById("x-b").value="30";click(w,'[data-xsave="1"]');
 assert.equal(ev(w,"S.sets.length"),1);assert.equal(ev(w,"S.sets[0].r"),30);assert.equal(ev(w,"S.xp.filter(x=>x.id.startsWith('ex:')).length"),1);
 assert.equal(ev(w,"Object.keys(metrics().best).length"),0);ev(w,"tab='evo';render()");assert.equal(w.document.querySelectorAll(".cal b.on").length,1);
 assert.equal(ev(w,"mission().type"),"rest");w.close()});
test("backup carrega plano e exercícios próprios",()=>{
 const w=W("seg",{});ev(w,"S.cx=[{id:'c_abc',n:'Caminhada',g:'cardio',eq:'',cardio:true,step:2.5,rg:[8,12]}];regCx(S.cx[0]);PLANS.seg.t='Meu Push';savePlan()");
 const j=ev(w,"JSON.stringify(Object.assign({app:'gymquest',v:1},S))");const w2=W("seg",{});
 const c=ev(w2,"cleanBackup("+j+")");assert.equal(c.cx.length,1);assert.equal(c.plan.seg.t,"Meu Push");
 const bad=ev(w2,"cleanBackup({sets:[],xp:[],plan:{x1:{t:'<b>',l:[['nao_existe',3,8,12],['supino',3,12,8]]}}}).plan");assert.equal(bad.x1.l.length,0);assert.doesNotMatch(bad.x1.t,/[<>]/);w.close();w2.close()});
test("exclusivos: criar, anotar, salvar, repetir, excluir; calendário; backup",()=>{
 const w=W("seg",{});const set=(id,v)=>{w.document.getElementById(id).value=v};
 ev(w,"tab='home';render()");assert.match(w.document.getElementById("app").textContent,/Fazer exercício exclusivo/);
 click(w,'[data-go="exc"]');set("x-new","Caminhada");click(w,'[data-xstart="1"]');
 set("x-n","Esteira");click(w,'[data-xadd="1"]');assert.equal(ev(w,"S.xcur.items.length"),0);
 set("x-m","30");set("x-k","3");click(w,'[data-xadd="1"]');assert.equal(ev(w,"S.xcur.items[0].min"),30);
 click(w,'[data-xfin="1"]');assert.equal(ev(w,"S.exlog.length"),1);assert.equal(ev(w,"S.xcur"),null);assert.equal(ev(w,"xpTotal()"),0);
 assert.match(w.document.getElementById("app").textContent,/Caminhada[\s\S]*1× feito/);
 click(w,'[data-xrep]');assert.match(w.document.getElementById("app").textContent,/Do último treino:/);
 click(w,'[data-xsug="Esteira"]');set("x-m","40");click(w,'[data-xadd="1"]');click(w,'[data-xfin="1"]');
 assert.equal(ev(w,"S.exlog.length"),2);assert.equal(ev(w,"S.ex.length"),1);
 ev(w,"tab='evo';render()");assert.equal(w.document.querySelectorAll(".cal b.on").length,1);
 const sj=ev(w,"JSON.stringify(S)");const c=ev(w,"cleanBackup("+sj+")");assert.equal(c.exlog.length,2);assert.equal(c.ex[0].name,"Caminhada");
 ev(w,"tab='exc';render()");click(w,'[data-xhist]');click(w,'[data-xdell]');assert.equal(ev(w,"S.exlog.length"),2);
 click(w,'[data-xdell]');assert.equal(ev(w,"S.exlog.length"),1);
 click(w,'[data-xdelt]');assert.equal(ev(w,"S.ex.length"),1);click(w,'[data-xdelt]');assert.equal(ev(w,"S.ex.length"),0);assert.equal(ev(w,"S.exlog.length"),0);w.close()});
