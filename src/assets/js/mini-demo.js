(() => {
  const { price: amount, periods: periodCount, principal, serviceFee: fee, paymentPerPeriod: first } = installmentPackage;
  const order = readOrder();
  const state = new URLSearchParams(location.search).get('state') || 'completed';
  const principalAmount = toFixedAmount(principal);
  const feeAmount = toFixedAmount(fee);
  const billAmount = toFixedAmount(first);
  const values = {
    orderNo: order.orderNo || '2026178348451789',
    packageName: installmentPackage.name,
    total: toFixedAmount(amount),
    principal: `${principalAmount}元`,
    fee: `${feeAmount}元`,
    principalAmount,
    feeAmount,
    periodCount,
    billAmount,
    billPeriod: `第${periodCount}/${periodCount}期`,
    dueDate: '2027-01-14',
    period: `${periodCount}期`,
    periodAmount: `每期应付${billAmount}元`,
    first: billAmount,
  };
  const agreement = document.getElementById('service-agreement');
  if (agreement) agreement.innerHTML = serviceAgreementHtml;
  document.querySelectorAll('[data-order]').forEach((element) => {
    element.textContent = values[element.dataset.order];
  });

  // Keep the pending state visible briefly in the offline walkthrough.
  function showSubmitting(button, label, nextPage, checkbox) {
    const originalLabel = button.textContent;
    if (checkbox) checkbox.disabled = true;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    button.textContent = label;
    const timer = window.setTimeout(() => go(nextPage), 500);

    // 离开时清理等待中的跳转和提交状态，避免返回时恢复到提交中。
    window.addEventListener('pagehide', () => {
      window.clearTimeout(timer);
      if (checkbox) checkbox.disabled = false;
      button.removeAttribute('aria-busy');
      button.textContent = originalLabel;
      button.disabled = false;
    }, { once: true });
  }

  const checkbox = document.getElementById('agree-service');
  const orderButton = document.getElementById('order-pay');
  const dialog = document.getElementById('agreement-dialog');
  if (checkbox && orderButton && dialog) {
    bindCheckboxState(checkbox, () => { orderButton.disabled = !checkbox.checked; });
    document.getElementById('open-agreement').addEventListener('click', () => {
      dialog.showModal();
      agreement.scrollTop = 0;
    });
    document.getElementById('close-agreement').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
    orderButton.addEventListener('click', () => {
      showSubmitting(orderButton, '办理中', './alipay-periodic.html', checkbox);
    });
  }
  const billButton = document.getElementById('bill-pay');
  if (billButton) {
    if (state === 'unavailable' || order.bill?.canPay === false) {
      billButton.disabled = true;
      billButton.textContent = '暂不可缴费';
      document.getElementById('payment-window').textContent =
        '当前账单暂不可缴费，缴费窗口开始时间为 2027-01-01 00:00:00。';
    } else {
      billButton.addEventListener('click', () => {
        showSubmitting(billButton, '提交中', './bill-result.html?state=processing');
      });
    }
  }

  const title = document.getElementById('result-title');
  if (!title) return;

  const isBill = location.pathname.endsWith('bill-result.html');
  const icon = document.getElementById('result-icon');
  const description = document.getElementById('result-description');
  const details = document.getElementById('result-details');
  const back = document.getElementById('result-back');
  back.addEventListener('click', () => go('../../index.html'));

  if (state === 'processing') {
    icon.classList.add('is-waiting');
    title.textContent = isBill ? '支付处理中' : '办理中';
    description.textContent = '结果确认中，请稍候，页面将自动更新';
    document.querySelector('.mini-result-hint').hidden = false;
    details.hidden = true;
    back.parentElement.hidden = true;
    window.setTimeout(() => location.replace(location.pathname + location.hash), 3000);
    return;
  }

  if (state === 'error') {
    icon.classList.add('is-warning');
    title.textContent = '结果查询失败';
    description.textContent = '服务暂时不可用，请稍后重试';
    details.hidden = true;
    const retry = document.createElement('button');
    retry.className = 'mini-button';
    retry.textContent = '重试';
    retry.addEventListener('click', () => showSubmitting(retry, '重试中', location.pathname + location.hash));
    back.classList.add('outline');
    back.before(retry);
    return;
  }

  const completed = state === 'completed';
  icon.classList.toggle('is-warning', !completed);
  const rows = [['订单编号', values.orderNo], ['商品名称', values.packageName]];
  if (isBill) {
    title.textContent = completed ? '支付成功' : '账单已关闭';
    description.textContent = completed ? '本期费用已缴清' : '账单已关闭，如有疑问请联系商家';
    rows.push(['账单金额', `${values.billAmount}元`], ['缴费期数', values.billPeriod]);
    if (completed) rows.push(['支付时间', '2027-01-14 10:30:00']);
  } else {
    title.textContent = completed ? '办理成功' : '办理已取消';
    description.textContent = completed ? '首期费用已支付，分期办理成功' : order.cancelReason || '未完成办理，请返回重新办理。';
    rows.push(['合约总金额', `${values.total}元`], ['首期应付金额', `${values.first}元`], ['分期期数', values.period]);
    if (completed) rows.push(['办理完成时间', '2026-11-15 10:30:00']);
  }

  rows.forEach(([label, value]) => {
    const row = document.createElement('div');
    row.className = 'mini-row';
    const name = document.createElement('dt');
    name.textContent = label;
    const content = document.createElement('dd');
    content.textContent = value;
    row.append(name, content);
    details.append(row);
  });
})();
