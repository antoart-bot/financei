const nav = [
  ["index.html", "⌂", "Visão geral"],
  ["contas.html", "▤", "Minhas contas"],
  ["movimentacoes.html", "⇄", "Movimentações"],
  ["mensal.html", "▦", "Visão mensal"]
];

export function mountLayout(active) {
  const links = nav.map(([href, ico, label]) =>
    `<a class="${active === href ? "active" : ""}" href="${href}"><span class="ico">${ico}</span>${label}</a>`
  ).join("");
  const mobile = nav.map(([href, ico, label]) =>
    `<a class="${active === href ? "active" : ""}" href="${href}"><span class="ico">${ico}</span><span>${label.split(" ")[0]}</span></a>`
  ).join("");

  document.body.insertAdjacentHTML("afterbegin", `
    <aside class="sidebar">
      <div class="brand">finan<span>ci</span>.</div>
      <div class="nav-label">MENU PRINCIPAL</div>
      <nav class="nav">${links}</nav>
      <div class="side-bottom"><button class="notify-button" id="enableNotifications">♧ Ativar notificações</button><div class="profile"><small data-user-email>Iniciando FINANCI…</small><small>Uso pessoal · sessão privada</small></div></div>
    </aside>
    <header class="mobile-header">
      <div class="brand">finan<span style="color:var(--orange)">ci</span>.</div>
    </header>
    <nav class="mobile-nav">${mobile}</nav>
  `);
}
