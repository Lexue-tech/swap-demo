// 门店、收银台、小程序和支付宝签约页共用商品数据。链接中只传商品标识。
const niuCatalog = [
  {
    id: 'nxt', number: 'NX122301', name: '小牛电动 NXT', title: '小牛电动 NXT 智能电动车',
    image: '../../assets/images/nxt.webp', model: 'NXT', category: '智能电动车', badge: '【头号旗舰】',
    price: 6999, original: 8699, rating: 100, sold: '200+',
  },
  {
    id: 'uqi', number: 'UQ122302', name: '小牛电动 UQi', title: '小牛电动 UQi 轻便电动车',
    image: '../../assets/images/uqi.webp', model: 'UQi', category: '轻便电动车',
    price: 4299, original: 4999, rating: 98, sold: 86,
  },
  {
    id: 'helmet', number: 'HM122303', name: '小牛电动 骑行头盔', title: '小牛电动 骑行头盔',
    image: '../../assets/images/helmet.webp',
    price: 199, original: 299, rating: 99, sold: '500+',
  },
  {
    id: 'inspection', number: 'JC122304', name: '整车外观检测', title: '【门店专享】整车外观检测',
    image: '../../assets/icons/clipboard-check.svg',
    price: 2.88, original: 49, rating: 95, sold: '200+',
  },
];

(() => {
  const params = new URLSearchParams(location.search);
  const productId = params.get('product');
  const product = niuCatalog.find(item => item.id === productId) || niuCatalog[0];
  const order = { ...product, store: '小牛电动（天宁寺店）', periods: 12, serviceFee: 0, start: '2026-12-23' };
  const settledOrder = {
    ...niuCatalog.find(item => item.model && item !== product),
    number: 'NX052016', periods: 12, serviceFee: 0, start: '2025-05-20',
  };
  const secondPaymentAt = '2027-01-20 10:30:00';

  function orderUrl(path) {
    const url = new URL(path, location.href);
    url.searchParams.set('product', order.id);
    return url.href;
  }

  // 分期计划和缴费记录使用同一份账单，尾差计入末期。
  function buildPlan({ price, serviceFee, periods, start }) {
    const principalFen = Math.round(price * 100);
    const totalFen = principalFen + Math.round(serviceFee * 100);
    const periodFen = Math.floor(totalFen / periods);
    const remainder = totalFen % periods;
    const bills = Array.from({ length: periods }, (_, index) => {
      const date = new Date(start);
      date.setUTCMonth(date.getUTCMonth() + index);
      return {
        period: index + 1,
        dueDate: date.toISOString().slice(0, 10),
        fen: periodFen + (index === periods - 1 ? remainder : 0),
      };
    });
    return { principalFen, totalFen, periodFen, remainder, bills };
  }

  const { principalFen, totalFen, periodFen, remainder, bills } = buildPlan(order);
  const amount = (periodFen / 100).toFixed(2);
  const payment = '¥' + amount;
  const finalAmount = ((periodFen + remainder) / 100).toFixed(2);
  const finalPayment = '¥' + finalAmount;
  const terms = order.periods + '期';
  const saving = '¥' + ((Math.round(order.original * 100) - principalFen) / 100);
  const plan = remainder
    ? `前${order.periods - 1}期 ${payment}，末期 ${finalPayment}`
    : payment + ' × ' + terms;
  const agreement = order.model ? '购车分期服务协议' : '分期服务协议';
  const billingDay = new Date(order.start).getUTCDate();
  const periodAmount = remainder
    ? `前${order.periods - 1}期每期${amount}元，末期${finalAmount}元`
    : `每期应付${amount}元`;
  const fields = {
    ...order, payment, amount, terms, saving, plan, agreement,
    checkoutTitle: (order.badge || '') + order.title,
    settledName: settledOrder.name,
    settledNumber: settledOrder.number,
    settledTerms: `${settledOrder.periods}/${settledOrder.periods}期`,
    price: '¥' + order.price,
    original: '¥' + order.original,
    total: '¥' + order.price.toLocaleString('zh-CN', { minimumFractionDigits: 2 }),
    discount: '-' + saving,
    contractAmount: (totalFen / 100).toFixed(2),
    principal: order.price.toFixed(2) + '元',
    fee: order.serviceFee.toFixed(2) + '元',
    periodAmount,
    debitSummary: `商户将于每月${billingDay}日自动从你的支付宝账户扣款${remainder ? '，' + periodAmount : amount + '元'}，本订单共${terms}。`,
    periodYuan: amount + '元',
    billPeriod: '第2/' + terms,
    remaining: order.periods - 1,
    secondDue: bills[1].dueDate,
    thirdDue: bills[2].dueDate,
    paidAt: secondPaymentAt,
  };
  document.querySelectorAll('[data-order-link]').forEach(link => {
    link.href = orderUrl(link.href);
  });
  // The billing preview uses the hash to scroll to the payment row.
  if (location.hash === '#preview' || params.has('preview')) {
    const back = document.querySelector('.page-back, .store-nav a, .checkout-nav a');
    back.href = './preview.html';
    back.setAttribute('aria-label', '返回单页预览');
  }
  document.querySelectorAll('[data-field]').forEach(node => {
    node.textContent = fields[node.dataset.field] ?? '';
  });
  document.querySelectorAll('[data-product-image]').forEach(image => {
    image.src = order.image;
  });
  const poster = document.querySelector('.goods-poster');
  if (poster && !order.model) poster.classList.add('simple');

  // A fresh entry always starts with the second installment due. The return
  // link carries the paid snapshot, including when opened using file://.
  const orders = document.querySelector('.orders');
  const paid = orders ? (params.get('paid') === '2' ? 2 : 1) : 0;
  if (paid === 2) {
    bills[1].paidDate = secondPaymentAt.slice(0, 10);
    const status = document.querySelector('#status');
    status.classList.replace('unpaid', 'active');
    status.textContent = '进行中';
    document.querySelector('#period').textContent = '第 2 期已缴清，共 ' + terms;
    document.querySelector('#due-label').textContent = '下期到期日';
    document.querySelector('#due').textContent = fields.thirdDue;
    document.querySelector('#bill-label').textContent = '下期应付';
    document.querySelector('#pay-bill a').hidden = true;
  }

  function schedule() {
    return bills.map(({ period, dueDate, fen }) => {
      return `<li><span>第 ${period} 期</span><time>${dueDate}</time><b>¥${(fen / 100).toFixed(2)}</b><span>待支付</span></li>`;
    }).join('');
  }

  function installmentRecords(installments, paidCount) {
    const rows = installments.map(({ period, fen, dueDate, paidDate }) => {
      const isPaid = period <= paidCount;
      const [state, tone] = isPaid ? ['已缴清', 'active']
        : period === 2 ? ['待缴费', 'unpaid'] : ['未到期', ''];
      // 除主动缴费外，演示中的已缴账单均在到期日扣款。
      const date = paidDate ?? dueDate;
      return `<li>
        <div>第 ${period} 期<time datetime="${date}">${isPaid ? '缴费日' : '到期日'} ${date}</time></div>
        <strong>¥${(fen / 100).toFixed(2)}</strong>
        <span class="status ${tone}">${state}</span>
      </li>`;
    }).join('');
    return ['缴费记录', `<ol class="installment-records">${rows}</ol>`];
  }

  function openSheet(key) {
    const sheets = {
      alipay: () => ['支付宝支付', `
        <div class="full-payment">
          <strong>${fields.total}</strong>
          <p>${order.store} · ${order.name}</p>
          <p>本次模拟全额支付，不会实际扣款。</p>
        </div>
        <button class="primary" data-dialog="alipayPaid">确认支付</button>`],
      alipayPaid: () => ['支付成功', `
        <div class="full-payment">
          <strong>${fields.total}</strong>
          <p>支付宝模拟支付完成，未实际扣款。</p>
        </div>
        <a class="primary" href="./store.html">完成</a>`],
      records: () => installmentRecords(bills, paid),
      settledRecords: () => installmentRecords(buildPlan(settledOrder).bills, settledOrder.periods),
      plan: () => ['分期计划', `
        <p>${order.name} · 共 ${terms}，合计 ¥${fields.contractAmount}</p>
        <ol class="plan">${schedule()}</ol>`],
      agreement: () => [agreement, `
        <p>${order.store} · ${order.name}</p>
        <p>合约总金额 ¥${fields.contractAmount}，${plan}。签约时支付首期，后续每月 ${billingDay} 日按期扣款。</p>
        <p>可在「我的订单」查看分期计划并主动缴费。已缴清的当期账单不会重复扣款。</p>
        <p>本协议仅供流程演示，不会产生真实交易。</p>`],
      authorization: () => ['付款授权服务协议', `
        <p>签约时使用所选付款方式支付首期 ${payment}，并授权支付宝按分期计划支付后续 ${fields.remaining} 期。</p>
        <p>分期计划为${plan}，下次扣款日为 ${fields.secondDue}。已主动缴清的账单不会重复扣款。</p>
        <p>本页仅模拟签约，不会真实授权或扣款。</p>`],
      method: () => ['选择扣款方式', ['按设置的扣款顺序支付', '余额', '余额宝'].map(method => `
        <button class="choice" data-method="${method}">${method}
          ${document.querySelector('#method').textContent === method ? '<img src="../../assets/icons/check.svg" alt="已选">' : ''}
        </button>`).join('')],
    };
    const [title, body] = sheets[key]();
    const dialog = document.createElement('dialog');
    dialog.setAttribute('aria-label', title);
    dialog.innerHTML = `<form method="dialog"><h2>${title}</h2>
      <button aria-label="关闭"><img src="../../assets/icons/x.svg" alt=""></button></form>${body}`;
    dialog.onclose = () => dialog.remove();
    dialog.onclick = event => {
      const method = event.target.closest('[data-method]');
      if (method) {
        document.querySelector('#method').textContent = method.dataset.method;
        dialog.close();
      }
    };
    document.body.append(dialog);
    dialog.showModal();
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-dialog]');
    if (!button) return;
    button.closest('dialog')?.close();
    openSheet(button.dataset.dialog);
  });

  const checkout = document.querySelector('#checkout');
  if (checkout) {
    const payment = checkout.elements.payment;
    if (location.hash === '#installment') payment.value = 'installment';
    checkout.onsubmit = event => {
      event.preventDefault();
      if (payment.value === 'installment') location.assign(orderUrl('./order-confirm.html'));
      else openSheet('alipay');
    };
  }

  const submit = document.querySelector('[data-submit]');
  if (submit) {
    const consent = document.querySelector('#agree, #authorize');
    const confirming = consent?.id === 'agree';
    const syncControls = () => { submit.disabled = !!consent && !consent.checked; };
    if (consent) consent.onchange = syncControls;
    window.addEventListener('pageshow', event => {
      if (event.persisted && submit.hasAttribute('aria-busy')) return location.reload();
      syncControls();
    });
    submit.onclick = () => {
      submit.disabled = true;
      submit.setAttribute('aria-busy', 'true');
      if (consent) consent.disabled = true;
      submit.textContent = submit.dataset.pending || (confirming ? '办理中' : '支付中…');
      const target = orderUrl(submit.dataset.submit);
      setTimeout(() => {
        if (confirming) location.assign(target);
        else location.replace(target);
      }, 500);
    };
  }
})();
