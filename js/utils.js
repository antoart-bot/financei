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
