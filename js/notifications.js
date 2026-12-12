import {listItems} from "./data.js";
import {dateBR,toast} from "./utils.js";

const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;};
const addDays=(iso,n)=>{const d=new Date(`${iso}T12:00:00`);d.setDate(d.getDate()+n);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;};

export function setupNotifications(user){
  const buttons=[...document.querySelectorAll("#enableNotifications")];
  const supported="Notification" in window && "serviceWorker" in navigator;
  const update=()=>buttons.forEach(b=>{b.textContent=!supported?"Notificações indisponíveis":Notification.permission==="granted"?"✓ Notificações ativadas":"♧ Ativar notificações";});
  update();
  buttons.forEach(b=>b.addEventListener("click",async()=>{
    if(!supported){toast("Este navegador não oferece suporte a notificações.","error");return;}
    try{
      const permission=await Notification.requestPermission();
      update();
      if(permission==="granted"){
        const reg=await navigator.serviceWorker.ready;
        await reg.showNotification("FINANCI ativado!",{body:"Vamos avisar quando suas contas estiverem próximas do vencimento.",icon:"./icon.svg",tag:"financi-enabled"});
        await checkDue(user);
      }
    }catch(e){console.error("Erro nas notificações:",e);}
  }));
  if(supported && Notification.permission==="granted") checkDue(user);
}

async function checkDue(user){
  try{
    const reg=await navigator.serviceWorker.ready;
    const accounts=await listItems(user.uid,"accounts");
    const now=today();
    for(const a of accounts){
      if(a.status==="paid")continue;
      const due=a.nextDueDate||a.dueDate;
      if(!due)continue;
      const days=Math.round((new Date(`${due}T12:00:00`)-new Date(`${now}T12:00:00`))/86400000);
      if(days!==3 && days!==0)continue;
      const key=`financi-notice-${a.id}-${due}-${days}`;
      if(localStorage.getItem(key))continue;
      await reg.showNotification(days===0?"Conta vence hoje":"Conta vence em 3 dias",{
        body:`${a.name} · ${dateBR(due)} · R$ ${Number(a.installmentAmount||a.totalAmount||a.amount||0).toFixed(2).replace(".",",")}`,
        icon:"./icon.svg",badge:"./icon.svg",tag:key,data:{url:"./contas.html"}
      });
      localStorage.setItem(key,"1");
    }
  }catch(e){console.error("Não foi possível verificar vencimentos:",e);}
}
