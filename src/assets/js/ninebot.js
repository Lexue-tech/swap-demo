// 门店、收银台、小程序和支付宝签约页共用商品数据，金额按商品和期数计算。
const ninebotCatalog = [
  {
    id: 'm5-100', number: 'NB122301', model: 'M5 100', badge: '头号旗舰',
    price: 6999, original: 8699, rating: 100, sold: 21,
  },
  {
    id: 'm5-200', number: 'NB122302', model: 'M5 200', badge: '头号续航',
    price: 20799, original: 20999, rating: 100, sold: 16,
  },
  {
    id: 'q5-95c', number: 'NB122303', model: 'Q5 95c', badge: '爆款热卖',
    price: 6099, original: 7399, sold: 8,
  },
  {
    id: 'q5-85c', number: 'NB122304', model: 'Q5 85c', badge: '爆款热卖',
    price: 5299, original: 6599, sold: 7,
  },
  {
    id: 'm5-125', number: 'NB122305', model: 'M5 125', edition: '单电版', badge: '头号旗舰',
    price: 7999, original: 9999, sold: 5,
  },
  {
    id: 'helmet', number: 'HM122303', name: '9号骑行头盔',
    price: 199, original: 299, rating: 99, sold: '500+',
  },
  {
    id: 'inspection', number: 'JC122304', name: '整车外观检测', badge: '门店专享',
    image: '../../assets/icons/clipboard-check.svg',
    price: 2.88, original: 49, rating: 95, sold: '200+',
  },
].map(item => {
  const name = item.model ? ['9号', item.model, item.edition].filter(Boolean).join(' ') : item.name;
  const badge = item.badge ? `【${item.badge}】` : '';
  return {
    ...item,
    name,
    title: badge + name + (item.model && !item.edition ? ' 电动摩托车' : ''),
    image: item.image ?? `../../assets/images/ninebot/${item.id}.webp`,
  };
});

(() => {
  const params = new URLSearchParams(location.search);
  const signedOrderKey = 'ninebot:signed';
  // 仅从首页进入主动缴费时沿用最近办成的订单，单页预览仍使用默认示例。
  let selection = params;
  if (location.hash === '#pay-bill' && !location.search && document.querySelector('.orders')) {
    try {
      const signed = sessionStorage.getItem(signedOrderKey);
      if (signed) selection = new URLSearchParams(signed);
    } catch {
      // 禁用存储时使用默认示例。
    }
  }
  const productId = selection.get('product');
  const product = ninebotCatalog.find(item => item.id === productId) || ninebotCatalog[0];
  const store = '9号电动车（天宁寺店）';
  // 整单费率以基点计。6、12 期沿用换电后台费率，24、36 期暂按 12 期月均费率估算，仅用于演示。
  const feeRateBps = { 6: 550, 12: 950, 24: 1900, 36: 2850 };
  const periodOptions = Object.keys(feeRateBps).map(Number);
  const requestedPeriods = Number(selection.get('periods'));
  const periods = periodOptions.includes(requestedPeriods) ? requestedPeriods : 12;
  const order = { ...product, store, periods, start: '2026-12-23' };

  function orderUrl(path, count = periods) {
    const url = new URL(path, location.href);
    url.searchParams.set('product', product.id);
    url.searchParams.set('periods', count);
    return url.href;
  }

  document.querySelectorAll('[data-order-link]').forEach(link => {
    link.href = orderUrl(link.href);
  });
  // 缴费预览用锚点定位操作区，因此也支持查询参数标识预览入口。
  const preview = location.hash === '#preview' || params.has('preview');
  if (preview) {
    document.querySelectorAll('.page-back, .store-nav a, .checkout-nav a').forEach(back => {
      back.href = './preview.html';
      back.setAttribute('aria-label', '返回单页预览');
    });
  }

  function fillFields(fields) {
    document.querySelectorAll('[data-field]').forEach(node => {
      node.textContent = fields[node.dataset.field] ?? '';
    });
  }

  if (document.querySelector('.store-nav')) return fillFields({ store });

  const secondPaymentAt = '2027-01-20 10:30:00';
  const formatFen = fen => (fen / 100).toFixed(2);

  // 与后台 HALF_EVEN 一致，恰好半分时取相邻的偶数分。
  function divideHalfEven(value, divisor) {
    const whole = Math.floor(value / divisor);
    const twiceRemainder = (value % divisor) * 2;
    if (twiceRemainder === divisor) return whole + whole % 2;
    return twiceRemainder > divisor ? whole + 1 : whole;
  }

  // 商品金额和服务费以分为单位分别分摊，末期结清两项尾差。
  function buildPlan({ price, periods, start }) {
    const principalFen = Math.round(price * 100);
    const feeFen = divideHalfEven(principalFen * feeRateBps[periods], 10000);
    const totalFen = principalFen + feeFen;
    const periodFeeFen = divideHalfEven(feeFen, periods);
    const periodFen = divideHalfEven(principalFen, periods) + periodFeeFen;
    const lastPeriodFen = totalFen - periodFen * (periods - 1);
    const bills = Array.from({ length: periods }, (_, index) => {
      const date = new Date(start);
      date.setUTCMonth(date.getUTCMonth() + index);
      return {
        period: index + 1,
        dueDate: date.toISOString().slice(0, 10),
        fen: index === periods - 1 ? lastPeriodFen : periodFen,
      };
    });
    return { principalFen, feeFen, periodFeeFen, totalFen, bills };
  }

  const plan = buildPlan(order);
  const { principalFen, feeFen, totalFen, bills } = plan;
  const pendingOrder = { ...order, bills, current: 2, paidCount: 1 };
  const amount = formatFen(bills[0].fen);
  const payment = '¥' + amount;
  const finalAmount = formatFen(bills[order.periods - 1].fen);
  const hasAdjustment = finalAmount !== amount;
  const terms = order.periods + '期';
  const savingFen = Math.round(order.original * 100) - principalFen;
  const saving = '¥' + (savingFen / 100);
  const agreement = order.model ? '购车分期服务协议' : '分期服务协议';
  const billingDay = new Date(order.start).getUTCDate();
  const periodAmount = hasAdjustment
    ? `前${order.periods - 1}期每期${amount}元，末期${finalAmount}元`
    : `每期应付${amount}元`;
  const fields = {
    ...order, payment, amount, terms, saving, agreement, billingDay,
    price: '¥' + order.price,
    original: '¥' + order.original,
    discount: '-' + saving,
    contractAmount: formatFen(totalFen),
    principal: formatFen(principalFen) + '元',
    fee: formatFen(feeFen) + '元',
    periodAmount,
    periodYuan: amount + '元',
    finalPeriodYuan: finalAmount + '元',
    billPeriod: `第${pendingOrder.current}/${terms}`,
    remaining: order.periods - 1,
    secondDue: bills[1].dueDate,
    paidAt: secondPaymentAt,
  };
  document.querySelectorAll('[data-vehicle-only]').forEach(node => {
    if (order.model) node.hidden = false;
    else node.remove();
  });
  if (!hasAdjustment) {
    document.querySelectorAll('[data-adjustment-only]').forEach(node => node.remove());
  }
  fillFields(fields);
  document.querySelectorAll('[data-product-image]').forEach(image => {
    image.src = order.image;
  });

  const checkout = document.querySelector('#checkout');
  if (checkout) {
    if (!order.model) document.querySelector('.goods-poster').classList.add('simple');
    const options = checkout.querySelector('#installment-options');
    options.innerHTML = periodOptions.map(count => {
      const option = count === periods ? plan : buildPlan({ ...order, periods: count });
      const first = formatFen(option.bills[0].fen);
      return `<label>
        <input type="radio" name="periods" value="${count}" data-first="${first}" ${count === periods ? 'checked' : ''}>
        <strong>¥${first} × ${count}期</strong>
        <small>服务费 ¥${formatFen(option.periodFeeFen)}/期</small>
      </label>`;
    }).join('');
    const isInstallment = () => checkout.elements.payment.value === 'installment';
    const label = checkout.querySelector('#checkout-label');
    const buttonAmount = checkout.querySelector('#checkout-amount');
    function updateCheckout() {
      const installment = isInstallment();
      const selected = options.querySelector(':checked');
      options.hidden = !installment;
      label.textContent = installment ? '首期支付' : '立即支付';
      buttonAmount.textContent = installment ? '¥' + selected.dataset.first : fields.price;
      if (!installment || options.scrollWidth <= options.clientWidth) return;
      const card = selected.closest('label');
      if (card.offsetLeft < options.scrollLeft || card.offsetLeft + card.offsetWidth > options.scrollLeft + options.clientWidth) {
        options.scrollLeft = card.offsetLeft;
      }
    }
    updateCheckout();
    checkout.addEventListener('change', event => {
      updateCheckout();
      if (event.target.name === 'periods') {
        history.replaceState(history.state, '', orderUrl(location.href, event.target.value));
      }
    });
    window.addEventListener('pageshow', updateCheckout);
    checkout.onsubmit = event => {
      event.preventDefault();
      if (isInstallment()) location.assign(orderUrl('./order-confirm.html', checkout.elements.periods.value));
    };
    return;
  }

  // 浏览器后退会恢复原列表，不会经过成功页的 ?paid=2 返回链接。
  const paymentKey = `ninebot:paid:${order.number}:${periods}`;

  function saveSession(key, value) {
    try {
      sessionStorage.setItem(key, value);
    } catch {
      // 存储不可用时仍允许完成模拟支付。
    }
  }

  function paidPeriods() {
    if (params.get('paid') === '2' || history.state?.paid === 2) return 2;
    try {
      if (!history.state?.paid) {
        // 新列表开启一轮演示，刷新和后退则沿用当前历史记录。
        history.replaceState({ ...history.state, paid: 1 }, '', selection === params ? location.href : orderUrl(location.href));
        sessionStorage.removeItem(paymentKey);
      } else if (sessionStorage.getItem(paymentKey) === '2') {
        history.replaceState({ ...history.state, paid: 2 }, '');
        return 2;
      }
    } catch {
      // 禁用浏览器存储时仍可使用页面内的返回链接。
    }
    return 1;
  }

  // 第一笔跟随所选商品，另外两笔用不同车型演示进行中和已结束的订单。
  function sampleOrders(paidCount) {
    const [settled, paid] = ninebotCatalog.filter(item => item.model && item !== product);
    const settledStart = '2025-05-20';
    const paidPlan = buildPlan({ ...paid, periods: 12, start: order.start });
    const settledPlan = buildPlan({ ...settled, periods: 12, start: settledStart });
    const paidDate = secondPaymentAt.slice(0, 10);
    if (paidCount === 2) bills[1].paidDate = paidDate;
    paidPlan.bills[1].paidDate = paidDate;
    return [
      { ...pendingOrder, paidCount, createdAt: `${order.start} 10:26` },
      { ...paid, bills: paidPlan.bills, current: 2, paidCount: 2, createdAt: `${order.start} 09:12` },
      { ...settled, number: 'NB052016', bills: settledPlan.bills, current: 12, paidCount: 12, createdAt: `${settledStart} 14:35` },
    ];
  }

  function orderRow(entry, index) {
    const { name, number, createdAt, bills, current, paidCount } = entry;
    const due = current > paidCount ? bills[current - 1] : null;
    const [state, tone] = due ? ['待缴费', 'unpaid']
      : paidCount === bills.length ? ['已结束', ''] : ['进行中', 'active'];
    return `
      <article aria-labelledby="order-${index}">
        <header>
          <h3 id="order-${index}">${name}</h3>
          <span class="status ${tone}">${state}</span>
        </header>
        <dl>
          <div class="mini-row"><dt>订单编号</dt><dd>${number}</dd></div>
          <div class="mini-row"><dt>下单时间</dt><dd>${createdAt}</dd></div>
          <div class="mini-row"><dt>缴费期数</dt><dd>${due ? '第' : ''}${current}/${bills.length}期</dd></div>
          ${due ? `
            <div class="mini-row"><dt>本期应付</dt><dd class="bill-amount">¥${formatFen(due.fen)}</dd></div>
            <div class="mini-row"><dt>本期到期日</dt><dd><time datetime="${due.dueDate}">${due.dueDate}</time></dd></div>` : ''}
        </dl>
        <div class="bill-actions"${due ? ' id="pay-bill"' : ''}>
          <button type="button" class="mini-button outline" data-dialog="records" data-index="${index}" aria-label="${name} 缴费记录" aria-haspopup="dialog">缴费记录</button>
          ${due ? `<a class="mini-button" href="${orderUrl('./bill-detail.html')}">去缴费</a>` : ''}
        </div>
      </article>`;
  }

  let orders = [];
  if (document.querySelector('.orders')) {
    const showOrders = () => {
      const paidCount = paidPeriods();
      if (orders[0]?.paidCount === paidCount) return;
      orders = sampleOrders(paidCount);
      renderOrderList(orders, orderRow);
    };
    showOrders();
    window.addEventListener('pageshow', event => {
      if (event.persisted) showOrders();
    });
  }

  function installmentRow({ period, dueDate, paidDate, fen }, detail, dateLabel = '') {
    const date = paidDate ?? dueDate;
    return `<li>
      <div class="due">${period === 1 ? '首期' : period + '期'}<time datetime="${date}">${dateLabel}${date}</time></div>
      <div class="debit"><b>¥${formatFen(fen)}</b> ${detail}</div>
    </li>`;
  }

  function deductionPlan() {
    // 划线价按期分摊团购优惠，尾差计入末期。
    const periodSavingFen = divideHalfEven(savingFen, order.periods);
    const lastSavingFen = savingFen - periodSavingFen * (order.periods - 1);
    const rows = bills.map(bill => {
      const originalFen = bill.fen + (bill.period === order.periods ? lastSavingFen : periodSavingFen);
      return installmentRow(bill, `<del>¥${formatFen(originalFen)}</del>`);
    }).join('');
    return ['扣款计划', `
      <p class="plan-summary"><span>共 ${order.periods} 期</span><span>合计 ¥${fields.contractAmount}</span></p>
      <ol class="deductions" aria-label="各期扣款金额" tabindex="0">${rows}</ol>`];
  }

  function installmentRecords({ bills: installments, current, paidCount }) {
    const paidFen = installments.slice(0, paidCount).reduce((sum, bill) => sum + bill.fen, 0);
    const rows = installments.map(bill => {
      const isPaid = bill.period <= paidCount;
      const [state, tone] = isPaid ? ['已缴清', 'active']
        : bill.period === current ? ['待缴费', 'unpaid'] : ['未开始', ''];
      const status = `<span class="status ${tone}">${state}</span>`;
      return installmentRow(bill, status, isPaid ? '缴费日 ' : '到期日 ');
    }).join('');
    return ['缴费记录', `
      <p class="plan-summary"><span>已缴 ${paidCount}/${installments.length} 期</span><span>累计缴费 ¥${formatFen(paidFen)}</span></p>
      <ol class="deductions installment-records" aria-label="各期缴费记录" tabindex="0">${rows}</ol>`];
  }

  function openSheet(key, index) {
    const sheets = {
      records: () => installmentRecords(index === undefined ? pendingOrder : orders[index]),
      overdue: () => ['逾期锁车及车辆归还规则', document.querySelector('#agreement-dialog .overdue-rules').outerHTML],
      deductions: deductionPlan,
      exit: () => ['提前退出说明', `
        <p>在支付宝进入「芝麻信用」中的「芝麻GO」，找到「${order.name} 优享分期」，查看退出方式。</p>
        <p>提前退出需退回已享优惠。完成全部 ${terms}后，无需退回优惠。</p>`],
      zhima: () => ['芝麻GO服务使用须知', `
        <p>您授权河北乐学数字科技有限公司查询您的芝麻信用评估结果，用于确认您能否参与「${order.name} 优享分期」。</p>
        <p>开通后，您可先享受 ${saving} 优惠，并承诺连续履约 ${terms}。首期支付 ${payment}，后续每月 ${billingDay} 日按计划扣款。</p>
        <p>若提前退出，需退回截至当期已享受的优惠。</p>`],
      authorization: () => ['付款授权服务协议', `
        <p>您同意开通芝麻GO周期扣款，授权支付宝向河北乐学数字科技有限公司支付「${order.name}」首期费用 ${payment}，并按扣款计划支付后续 ${fields.remaining} 期费用。</p>
        <p>本订单${periodAmount}。自 ${fields.secondDue} 起，每月 ${billingDay} 日扣款。已主动缴清的账单不会重复扣款。</p>`],
    };
    const [title, body] = sheets[key]();
    const dialog = document.createElement('dialog');
    dialog.setAttribute('aria-label', title);
    dialog.innerHTML = `<form method="dialog"><h2>${title}</h2>
      <button aria-label="关闭"><img src="../../assets/icons/x.svg" alt=""></button></form>${body}`;
    dialog.onclose = () => dialog.remove();
    dialog.onclick = event => {
      if (event.target === dialog) dialog.close();
    };
    document.body.append(dialog);
    dialog.showModal();
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-dialog]');
    if (button) openSheet(button.dataset.dialog, button.dataset.index);
  });

  function bindOrderConsents(syncControls) {
    const agreementDialog = document.querySelector('#agreement-dialog');
    document.querySelector('#open-agreement').onclick = () => {
      agreementDialog.showModal();
      agreementDialog.querySelector('.rules-content').scrollTop = 0;
    };
    document.querySelector('#close-agreement').onclick = () => agreementDialog.close();
    agreementDialog.onclick = event => {
      if (event.target === agreementDialog) agreementDialog.close();
    };

    const overdue = document.querySelector('#acknowledge-overdue');
    const authorization = document.querySelector('#overdue-authorization');
    if (overdue) {
      overdue.onclick = event => {
        if (!overdue.checked) return;
        event.preventDefault();
        authorization.returnValue = '';
        authorization.showModal();
      };
      authorization.onclick = event => {
        if (event.target === authorization) authorization.close();
      };
      authorization.onclose = () => {
        overdue.checked = authorization.returnValue === 'accept';
        syncControls();
      };
    }
  }

  const submit = document.querySelector('[data-submit]');
  if (submit) {
    const consents = [...document.querySelectorAll('.mini-check input')];
    const confirming = !!submit.closest('.mini-order');
    const syncControls = () => {
      submit.disabled = submit.hasAttribute('aria-busy') || consents.some(input => !input.checked);
    };
    consents.forEach(input => { input.onchange = syncControls; });
    if (confirming) bindOrderConsents(syncControls);
    syncControls();
    window.addEventListener('pageshow', event => {
      if (event.persisted && submit.hasAttribute('aria-busy')) return location.reload();
      syncControls();
    });
    submit.onclick = () => {
      syncControls();
      if (submit.disabled) return;
      submit.disabled = true;
      submit.setAttribute('aria-busy', 'true');
      consents.forEach(input => { input.disabled = true; });
      document.querySelectorAll('.mini-check button').forEach(button => { button.disabled = true; });
      submit.textContent = submit.dataset.pending;
      const target = orderUrl(submit.dataset.submit);
      const timer = setTimeout(() => {
        if (submit.closest('.mini-bill-action')) saveSession(paymentKey, '2');
        if (!preview && submit.dataset.submit === './order-result.html') {
          saveSession(signedOrderKey, new URL(target).search);
        }
        if (confirming) location.assign(target);
        else location.replace(target);
      }, 500);
      window.addEventListener('pagehide', () => clearTimeout(timer), { once: true });
    };
  }
})();
