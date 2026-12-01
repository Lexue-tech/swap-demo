// Static catalog. Prices and installment fees are in yuan.
const packages = [
  { id: 'trial', name: '全国准生产测试套餐', price: 0.01, original: 300, days: 30, voltage: '不限', capacity: '30Ah', refundable: true },
  { id: 'standard', name: '标准套餐', price: 299, days: 30, voltage: '60V', capacity: '30Ah' },
  { id: 'installment', name: '标准套餐', price: 299, days: 30, voltage: '60V', capacity: '30Ah', periods: 2, feePerPeriod: 2 },
  { id: 'ten-day', name: '十天体验套餐', price: 99, days: 10, voltage: '48V', capacity: 'MAX', refundable: true, type: '次卡套餐' },
];
const installmentPackage = packages.find(item => item.periods);

function productMarkup(item) {
  return `<div class="product-main">
    <div class="battery" aria-hidden="true"><i>ϟ</i></div>
    <div><h2>${item.name}</h2>
      <div class="price">¥${item.price}
        ${item.original ? `<del>¥${item.original}</del>` : ''}
        ${item.periods ? '<small>支持分期</small>' : ''}
      </div>
      <div class="spec">租期：${item.days}天　电压：${item.voltage}</div>
    </div></div>
    <div class="tags"><span>${item.type || '不限换电池次数'}</span><span>${item.refundable ? '租金可退' : '租金不可退'}</span></div>`;
}

function initShop() {
  let selected = packages.find(item => item.id === location.hash.slice(1)) || installmentPackage;
  const list = document.querySelector('#packages');
  const filters = document.querySelector('#filter-rows');
  const groups = [
    ['电池电压', ['全部', '48V·新国标', '60V·电轻摩', '72V·电摩']],
    ['电池容量', ['不限', '30Ah', 'MAX']],
    ['套餐类型', ['全部', '不限次套餐', '次卡套餐']],
  ];
  filters.innerHTML = groups.map(([label, options], i) =>
    `<div class="filter-row"><span class="filter-label">${label}</span><div class="chips">${options.map((option, j) =>
      `<label><input type="radio" name="filter-${i}" ${j === 0 ? 'checked' : ''} value="${option}"><span>${option}</span></label>`
    ).join('')}</div></div>`).join('');
  const agree = document.querySelector('#agree');
  const pay = document.querySelector('#continue');
  const sheet = document.querySelector('#package-info');
  const checkoutSlot = document.querySelector('#checkout-slot');
  const footer = checkoutSlot.querySelector('footer');
  function sync() {
    list.querySelectorAll('[data-id]').forEach(card => {
      card.setAttribute('aria-pressed', String(card.dataset.id === selected?.id));
    });
    document.querySelector('#selected-price').textContent = selected ? '¥' + selected.price : '—';
    pay.disabled = !selected || !agree.checked;
  }
  function render() {
    const [voltage, capacity, type] = [...filters.querySelectorAll(':checked')].map(input => input.value);
    const visible = packages.filter(item =>
      (voltage === '全部' || item.voltage === '不限' || voltage.startsWith(item.voltage)) &&
      (capacity === '不限' || item.capacity === capacity) &&
      (type === '全部' || (item.type || '不限次套餐') === type)
    );
    if (!visible.includes(selected)) selected = visible[0];
    list.innerHTML = visible.map(item =>
      `<article class="card"><button type="button" class="select-package" data-id="${item.id}">${productMarkup(item)}</button>
      <button type="button" class="info" data-info="${item.id}" aria-haspopup="dialog" aria-controls="package-info">套餐说明</button></article>`).join('') || '<p>暂无符合条件的套餐</p>';
    sync();
  }
  list.addEventListener('click', event => {
    const button = event.target.closest('[data-id], [data-info]');
    if (!button) return;
    selected = packages.find(item => item.id === (button.dataset.id || button.dataset.info));
    sync();
    if (button.dataset.info) {
      const duration = selected.days === 30 ? '本套餐是按月套餐，可连续使用30天' : `本套餐可连续使用${selected.days}天`;
      const limit = selected.type ? '' : '，生效期间不限换电次数';
      document.querySelector('#package-description').textContent =
        `${duration}，生效后的第${selected.days + 1}天失效${limit}，如购买当时无有效套餐，则套餐购买后立即生效；如购买多个套餐，按购买先后顺序依次自动生效，即上一个套餐结束后，下一个套餐自动生效。如您有其他优惠券，激活优惠券后，在当前套餐结束后优惠券自动生效；套餐到期后24小时内，如未归还电池或未续费，则会产生逾期费，逾期费按10元/天收取。`;
      checkoutSlot.style.height = footer.offsetHeight + 'px';
      sheet.append(footer);
      sheet.showModal();
    }
  });
  sheet.querySelector('header button').onclick = () => sheet.close();
  sheet.onclick = event => { if (event.target === sheet) sheet.close(); };
  sheet.onclose = () => {
    checkoutSlot.append(footer);
    checkoutSlot.style.height = '';
  };
  filters.addEventListener('change', render);
  document.querySelector('#toggle-filters').onclick = event => {
    filters.inert = !filters.inert;
    event.currentTarget.setAttribute('aria-expanded', String(!filters.inert));
    event.currentTarget.textContent = filters.inert ? '筛选展示' : '收起';
  };
  agree.addEventListener('change', sync);
  pay.onclick = () => { location.href = './tower-cashier.html?package=' + selected.id; };
  render();
}

function initDetail() {
  const id = new URLSearchParams(location.search).get('package');
  const item = packages.find(entry => entry.id === id) || installmentPackage;
  document.querySelector('.bar a').href = './cashier.html#' + item.id;
  document.querySelector('#product').innerHTML = productMarkup(item);
  document.querySelector('#total').textContent = '¥' + item.price.toFixed(2);
  const open = document.querySelector('#open-sheet');
  if (!item.periods) {
    open.disabled = true;
    open.textContent = '该套餐不支持分期';
    return;
  }
  const sheet = document.querySelector('#payment-sheet');
  const serviceFee = item.feePerPeriod * item.periods;
  const amount = item.price + serviceFee;
  const installment = amount / item.periods;
  document.querySelector('#sheet-amount').textContent = '¥' + item.price.toFixed(2);
  document.querySelector('#installment-amount').textContent = '¥' + installment.toFixed(2);
  document.querySelector('#installment-count').textContent = item.periods;
  document.querySelector('#installment-fee').textContent = `服务费¥${item.feePerPeriod}/期`;
  open.onclick = () => sheet.showModal();
  document.querySelector('#close-sheet').onclick = () => sheet.close();
  sheet.onclick = event => { if (event.target === sheet) sheet.close(); };
  document.querySelector('#confirm').onclick = () => {
    saveOrder({
      packageName: item.name, productAmount: item.price, serviceFee, amount,
      installment: item.periods + '个月', firstPaymentAmount: installment,
      bill: { amount: installment, periodNo: 2 },
      orderNo: 'DEMO' + Date.now(),
    });
    sheet.close();
    go('./order-confirm.html');
  };
}

if (document.querySelector('#packages')) initShop();
else initDetail();
