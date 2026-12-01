(() => {
  const order = readOrder();
  const amount = Number(order.amount ?? 756);
  const fee = Number(order.serviceFee ?? 26);
  const principal = Number(order.productAmount ?? amount - fee);
  const periodCount = Number.parseInt(order.installment, 10) || 3;
  const first = Number(order.firstPaymentAmount ?? amount / periodCount);
  const state = new URLSearchParams(location.search).get('state') || 'completed';
  const bill = order.bill ?? {};
  const values = {
    orderNo: order.orderNo || '2026178348451789',
    packageName: order.packageName || '900元季卡',
    total: toFixedAmount(amount),
    principal: `${toFixedAmount(principal)}元`,
    fee: `${toFixedAmount(fee)}元`,
    principalAmount: toFixedAmount(principal),
    feeAmount: toFixedAmount(fee),
    periodCount,
    billAmount: toFixedAmount(bill.amount ?? 252),
    billPeriod: `第${bill.periodNo ?? Math.min(2, periodCount)}/${periodCount}期`,
    dueDate: bill.dueDate ?? '2026-12-15',
    period: `${periodCount}期`,
    periodAmount: `每期应付${toFixedAmount(first)}元`,
    first: toFixedAmount(first),
  };
  const agreement = document.getElementById('service-agreement');
  if (agreement) agreement.innerHTML = serviceAgreementHtml;
  document.querySelectorAll('[data-order]').forEach((element) => {
    element.textContent = values[element.dataset.order];
  });

  // Keep the pending state visible briefly in the offline walkthrough.
  function showSubmitting(button, label, nextPage) {
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    button.textContent = label;
    window.setTimeout(() => go(nextPage), 500);
  }

  window.addEventListener('pageshow', (event) => {
    if (event.persisted && document.querySelector('[aria-busy="true"]')) location.reload();
  });

  const checkbox = document.getElementById('agree-service');
  const orderButton = document.getElementById('order-pay');
  const dialog = document.getElementById('agreement-dialog');
  if (checkbox && orderButton && dialog) {
    checkbox.addEventListener('change', () => { orderButton.disabled = !checkbox.checked; });
    document.getElementById('open-agreement').addEventListener('click', (event) => {
      event.preventDefault();
      dialog.hidden = false;
      document.body.classList.add('mini-dialog-open');
      document.getElementById('close-agreement').focus();
    });
    const close = () => { dialog.hidden = true; document.body.classList.remove('mini-dialog-open'); document.getElementById('open-agreement').focus(); };
    document.getElementById('close-agreement').addEventListener('click', close);
    dialog.addEventListener('click', (event) => { if (event.target === dialog) close(); });
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !dialog.hidden) close(); });
    orderButton.addEventListener('click', () => {
      checkbox.disabled = true;
      showSubmitting(orderButton, '办理中', './alipay-periodic.html');
    });
  }
  const billButton = document.getElementById('bill-pay');
  if (billButton) {
    if (state === 'unavailable' || bill.canPay === false) {
      billButton.disabled = true;
      billButton.textContent = '暂不可缴费';
      document.querySelector('.mini-bill-action p').textContent =
        `当前账单暂不可缴费，缴费窗口开始时间为 ${bill.payableAt ?? '2026-12-01 00:00:00'}。`;
    } else {
      billButton.addEventListener('click', () => {
        showSubmitting(billButton, '提交中', './bill-result.html?state=processing');
      });
    }
  }
  const title = document.getElementById('result-title');
  if (!title) return;
  const isBill = location.pathname.endsWith('bill-result.html');
  const processing = state === 'processing';
  const completed = state === 'completed';
  const icon = document.getElementById('result-icon');
  const description = document.getElementById('result-description');
  const details = document.getElementById('result-details');
  const back = document.getElementById('result-back');
  if (processing) {
    document.querySelector('.mini-page').classList.add('mini-processing');
    icon.classList.add('is-waiting');
    title.textContent = isBill ? '支付处理中' : '办理中';
    description.textContent = '结果确认中，请稍候，页面将自动更新';
    const hint = document.createElement('p'); hint.className = 'mini-result-hint'; hint.textContent = '如长时间未完成，请联系客服处理。';
    description.after(hint);
    details.remove();
    back.parentElement.remove();
    window.setTimeout(() => location.replace(location.pathname.split('/').pop()), 3000);
    return;
  }
  icon.classList.toggle('is-warning', !completed);
  title.textContent = isBill ? (completed ? '支付成功' : '账单已关闭') : (completed ? '办理成功' : '办理已取消');
  description.textContent = isBill ? (completed ? '本期费用已缴清' : '账单已关闭，请返回铁塔 APP 查看') : (completed ? '首期费用已支付，换电服务已开通' : order.cancelReason || '未完成办理，请返回重新办理.');
  const rows = isBill
    ? [['订单编号', values.orderNo], ['商品名称', values.packageName], ['账单金额', `${values.billAmount}元`], ['缴费期数', values.billPeriod], ...(completed ? [['支付时间', '2026-11-15 10:30:00']] : [])]
    : [['订单编号', values.orderNo], ['商品名称', values.packageName], ['合约总金额', `${values.total}元`], ['首期应付金额', `${values.first}元`], ['订单期数', values.period], ...(completed ? [['办理完成时间', '2026-11-15 10:30:00']] : [])];
  rows.forEach(([label, value]) => {
    const row = document.createElement('div'); row.className = 'mini-row';
    const name = document.createElement('span'); name.textContent = label;
    const content = document.createElement('strong'); content.textContent = value;
    row.append(name, content); details.append(row);
  });
  back.addEventListener('click', () => go('../index.html'));
})();
