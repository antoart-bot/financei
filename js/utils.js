export const money = value => new Intl.NumberFormat("pt-BR", {style:"currency",currency:"BRL"}).format(Number(value)||0);
export const dateBR = value => value ? new Date(`${value}T12:00:00`).toLocaleDateString("pt-BR") : "—";
export const todayISO = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
export const monthISO = (date=todayISO()) => date.slice(0,7);
export const addMonths = (iso, amount) => { const [y,m,d]=iso.split("-").map(Number); const target=new Date(y,m-1+amount,1); const last=new Date(target.getFullYear(),target.getMonth()+1,0).getDate(); return `${target.getFullYear()}-${String(target.getMonth()+1).padStart(2,"0")}-${String(Math.min(d,last)).padStart(2,"0")}`; };
export const escapeHTML = value => String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export function toast(message, type="ok") { let el=document.querySelector("#toast"); if(!el){el=document.createElement("div");el.id="toast";document.body.append(el);} el.className=`toast show ${type}`;el.textContent=message;clearTimeout(window.__toastTimer);window.__toastTimer=setTimeout(()=>el.classList.remove("show"),3200); }
export function getSelectedMonth(inputId="monthFilter"){const el=document.getElementById(inputId);return el?.value||monthISO();}
export function setDefaultMonth(inputId="monthFilter"){const el=document.getElementById(inputId);if(el)el.value=monthISO();}
export function monthLabel(iso){const [y,m]=iso.split("-").map(Number);return new Date(y,m-1,1).toLocaleDateString("pt-BR",{month:"long",year:"numeric"});}


// Caixa de diálogo visual do FINANCI: substitui confirm() nativo.
export function confirmBox({title="Confirmar ação", message="Deseja continuar?", confirmText="Confirmar", cancelText="Cancelar", danger=false}={}) {
  return new Promise(resolve => {
    let layer=document.getElementById("financiDialog");
    if(!layer){
      layer=document.createElement("div");
      layer.id="financiDialog";
      layer.className="modal-backdrop hidden";
      layer.innerHTML=`<section class="dialog-card" role="dialog" aria-modal="true" aria-labelledby="financiDialogTitle"><div class="dialog-mark">?</div><h2 id="financiDialogTitle"></h2><p class="dialog-message"></p><div class="dialog-actions"><button type="button" class="btn btn-ghost" data-dialog-cancel></button><button type="button" class="btn btn-primary" data-dialog-confirm></button></div></section>`;
      document.body.append(layer);
    }
    layer.querySelector("#financiDialogTitle").textContent=title;
    layer.querySelector(".dialog-message").textContent=message;
    const cancel=layer.querySelector("[data-dialog-cancel]");
    const yes=layer.querySelector("[data-dialog-confirm]");
    cancel.textContent=cancelText; yes.textContent=confirmText;
    yes.className=`btn ${danger?"btn-danger":"btn-primary"}`;
    layer.classList.remove("hidden");
    const finish=value=>{layer.classList.add("hidden");cancel.onclick=null;yes.onclick=null;layer.onclick=null;document.removeEventListener("keydown",key);resolve(value);};
    cancel.onclick=()=>finish(false); yes.onclick=()=>finish(true);
    layer.onclick=e=>{if(e.target===layer)finish(false);};
    const key=e=>{if(e.key==="Escape")finish(false);if(e.key==="Enter")finish(true);};
    document.addEventListener("keydown",key);
    cancel.focus();
  });
}
