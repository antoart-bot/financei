import { requireUser } from './auth.js';
import { mountLayout } from './layout.js';
import { listItems, saveItem, removeItem, payInstallment, undoInstallment } from './data.js';
import { money, dateBR, toast, monthISO, confirmBox } from './utils.js';
import { setupNotifications } from './notifications.js';

mountLayout('contas.html');
const $ = id => document.getElementById(id);
let user;
let items = [];
const modal = $('accountModal');

function open() {
  modal.classList.remove('hidden');
  $('name').focus();
}

function close() {
  modal.classList.add('hidden');
  $('accountForm').reset();
  $('accountId').value = '';
  $('installmentsTotal').value = 1;
  $('modalTitle').textContent = 'Nova conta';
  preview();
}

function toCents(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100);
}

// O usuário informa o valor real de cada parcela. O total é a soma delas.
function calculate() {
  const base = Number($('totalAmount').value) || 0;
  const count = Number($('installmentsTotal').value);
  const installment = Number($('installmentAmount').value) || 0;
  const validCount = Number.isInteger(count) && count >= 1 && count <= 360;
  const totalCents = toCents(installment) * (validCount ? count : 0);
  const baseCents = toCents(base);
  const adjustmentCents = totalCents - baseCents;

  return {
    base,
    count,
    installment,
    total: totalCents / 100,
    adjustment: adjustmentCents / 100,
    validCount,
    validInstallment: Number.isFinite(installment) && installment > 0
  };
}

function preview() {
  const c = calculate();
  const el = $('installmentPreview');

  if (c.base <= 0 || !c.validCount || !c.validInstallment) {
    el.textContent = 'Informe o valor original, a quantidade de parcelas e quanto ficou cada parcela.';
    return;
  }

  let adjustmentLine = '';
  if (c.adjustment > 0) {
    adjustmentLine = `Taxas/juros no total: <b>${money(c.adjustment)}</b>`;
  } else if (c.adjustment < 0) {
    adjustmentLine = `Desconto em relação ao valor original: <b>${money(Math.abs(c.adjustment))}</b>`;
  } else {
    adjustmentLine = 'Sem taxa ou desconto em relação ao valor original.';
  }

  el.innerHTML = `Valor original: <b>${money(c.base)}</b><br>`
    + `Parcelamento: <b>${c.count} × ${money(c.installment)}</b><br>`
    + `Total que será pago: <b>${money(c.total)}</b><br>`
    + adjustmentLine;
}

function render() {
  const month = $('monthFilter').value || monthISO();
  const status = $('statusFilter').value;
  const filtered = items.filter(account =>
    (account.nextDueDate || account.dueDate || '').startsWith(month)
    && (status === 'all' || (status === 'paid' ? account.status === 'paid' : account.status !== 'paid'))
  );

  $('accountList').innerHTML = filtered.length ? filtered.map(account => {
    const total = account.installmentsTotal || 1;
    const paid = account.installmentsPaid || 0;
    const remaining = Math.max(0, total - paid);
    const percentage = Math.round(paid / total * 100);
    const adjustment = Number(account.totalAmount || account.amount || 0) - Number(account.baseAmount ?? account.totalAmount ?? account.amount ?? 0);
    const adjustmentLabel = adjustment > 0
      ? ` · Taxas/juros ${money(adjustment)}`
      : adjustment < 0 ? ` · Desconto ${money(Math.abs(adjustment))}` : '';
    const installmentValue = Number(account.installmentAmount)
      || Number(account.totalAmount || account.amount || 0) / total;

    return `<article class="card account-card">
      <div style="flex:1;min-width:0">
        <h3>${escapeHTML(account.name)}</h3>
        <div class="account-meta">${escapeHTML(account.category || 'Outros')} · Vencimento ${dateBR(account.nextDueDate || account.dueDate)}<br>
          ${paid} de ${total} parcela(s) paga(s) · ${remaining} restante(s)
        </div>
        <div class="progress"><span style="width:${percentage}%"></span></div>
        <small class="muted">${percentage}% concluído · Total ${money(account.totalAmount || account.amount)}${adjustmentLabel}</small>
      </div>
      <div>
        <div class="account-value">${money(installmentValue)}<div class="muted" style="font:12px 'DM Sans'">por parcela</div></div>
        <div class="account-actions">
          ${account.status !== 'paid'
            ? `<button class="btn btn-primary btn-sm" data-pay="${account.id}">Marcar paga</button>`
            : '<span class="pill paid">Quitada</span>'}
          ${paid > 0 ? `<button class="btn btn-ghost btn-sm" data-undo="${account.id}">Desfazer</button>` : ''}
          <button class="btn btn-ghost btn-sm" data-edit="${account.id}">Editar</button>
          <button class="btn btn-danger btn-sm" data-delete="${account.id}">Excluir</button>
        </div>
      </div>
    </article>`;
  }).join('') : '<div class="card empty"><strong>Nenhuma conta neste filtro.</strong>Cadastre uma conta para acompanhar seus vencimentos.</div>';
}

async function refresh() {
  try {
    items = await listItems(user.uid, 'accounts');
    render();
  } catch (error) {
    console.error(error);
    toast('Não foi possível carregar suas contas.', 'error');
  }
}

$('newAccount').addEventListener('click', () => {
  close();
  open();
});
$('closeModal').addEventListener('click', close);
$('cancelForm').addEventListener('click', close);
['totalAmount', 'installmentsTotal', 'installmentAmount'].forEach(id => {
  $(id).addEventListener('input', preview);
});
$('monthFilter').value = monthISO();
$('monthFilter').addEventListener('change', render);
$('statusFilter').addEventListener('change', render);

$('accountForm').addEventListener('submit', async event => {
  event.preventDefault();

  const id = $('accountId').value;
  const old = items.find(item => item.id === id);
  const calculated = calculate();
  if (!Number.isFinite(calculated.base) || calculated.base <= 0
      || !calculated.validCount || !calculated.validInstallment) {
    toast('Confira o valor original, a quantidade e o valor de cada parcela.', 'error');
    return;
  }

  if (old && (old.installmentsPaid || 0) > 0) {
    const oldTotalCents = toCents(old.totalAmount ?? old.amount);
    const oldInstallmentCents = toCents(old.installmentAmount ?? (oldTotalCents / (old.installmentsTotal || 1)));
    if (oldTotalCents !== toCents(calculated.total)
        || old.installmentsTotal !== calculated.count
        || oldInstallmentCents !== toCents(calculated.installment)) {
      toast('Esta conta já tem parcelas pagas. Para preservar o histórico, não altere valores ou quantidade de parcelas.', 'error');
      return;
    }
  }

  const dueDate = $('dueDate').value;
  const data = {
    name: $('name').value.trim(),
    baseAmount: calculated.base,
    feeType: 'manual',
    feeValue: 0,
    feeAmount: Math.max(0, calculated.adjustment),
    discountAmount: Math.max(0, -calculated.adjustment),
    adjustmentAmount: calculated.adjustment,
    totalAmount: calculated.total,
    amount: calculated.total,
    installmentsTotal: calculated.count,
    installmentsPaid: old?.installmentsPaid || 0,
    installmentAmount: calculated.installment,
    dueDate,
    nextDueDate: old?.nextDueDate || dueDate,
    category: $('category').value,
    status: old?.status || 'pending'
  };

  if (!data.name || !dueDate) {
    toast('Preencha o nome e o vencimento.', 'error');
    return;
  }

  try {
    await saveItem(user.uid, 'accounts', id, data);
    toast(id ? 'Conta atualizada.' : 'Conta cadastrada.');
    close();
    await refresh();
  } catch (error) {
    console.error(error);
    toast('Erro ao salvar a conta.', 'error');
  }
});

$('accountList').addEventListener('click', async event => {
  const pay = event.target.closest('[data-pay]')?.dataset.pay;
  const undo = event.target.closest('[data-undo]')?.dataset.undo;
  const edit = event.target.closest('[data-edit]')?.dataset.edit;
  const remove = event.target.closest('[data-delete]')?.dataset.delete;

  try {
    if (pay) {
      const account = items.find(item => item.id === pay);
      if (!await confirmBox({
        title: 'Registrar pagamento?',
        message: `Confirmar o pagamento da parcela de ${money(account.installmentAmount)} de "${account.name}"?`,
        confirmText: 'Confirmar pagamento'
      })) return;
      await payInstallment(user.uid, account);
      toast('Parcela registrada como paga.');
      await refresh();
    } else if (undo) {
      const account = items.find(item => item.id === undo);
      if (!await confirmBox({
        title: 'Desfazer pagamento?',
        message: `O pagamento mais recente de "${account.name}" será desfeito.`,
        confirmText: 'Desfazer pagamento',
        danger: true
      })) return;
      await undoInstallment(user.uid, account);
      toast('Pagamento desfeito.');
      await refresh();
    } else if (edit) {
      const account = items.find(item => item.id === edit);
      const count = account.installmentsTotal || 1;
      const totalCents = toCents(account.totalAmount ?? account.amount);
      const legacyInstallment = Math.round(totalCents / count) / 100;

      $('accountId').value = account.id;
      $('name').value = account.name || '';
      $('totalAmount').value = account.baseAmount ?? account.totalAmount ?? account.amount ?? '';
      $('dueDate').value = account.dueDate || '';
      $('category').value = account.category || 'Outros';
      $('installmentsTotal').value = count;
      $('installmentAmount').value = account.installmentAmount ?? legacyInstallment;
      $('modalTitle').textContent = 'Editar conta';
      preview();
      open();
    } else if (remove) {
      const account = items.find(item => item.id === remove);
      if (!await confirmBox({
        title: 'Excluir conta?',
        message: `"${account.name}" e seu histórico de parcelas serão excluídos permanentemente.`,
        confirmText: 'Excluir conta',
        danger: true
      })) return;
      await removeItem(user.uid, 'accounts', remove);
      toast('Conta excluída.');
      await refresh();
    }
  } catch (error) {
    console.error(error);
    toast(error.message || 'Não foi possível concluir a operação.', 'error');
  }
});

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

requireUser(currentUser => {
  user = currentUser;
  setupNotifications(currentUser);
  refresh();
});
