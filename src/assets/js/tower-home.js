(() => {
  // Standalone, read-only samples. Starting a checkout does not create an active order here.
  const orders = [
    { applicationNo: 'AP20261124008621', createdAt: '2026-11-24 10:26', fulfillmentStatus: 'ACTIVE' },
    { applicationNo: 'AP20260820003918', createdAt: '2026-08-20 14:35', fulfillmentStatus: 'COMPLETED' },
    { applicationNo: 'AP20260519004278', createdAt: '2026-05-19 12:10', fulfillmentStatus: 'COMPLETED' },
  ];
  const home = document.querySelector('#home');
  const authError = document.querySelector('#auth-error');
  const panels = document.querySelectorAll('.order-panel > div');
  const rows = document.querySelector('#order-rows');
  const expand = document.querySelector('.expand-orders');
  const collapsedCount = 2;

  function renderOrders(expanded) {
    const visibleOrders = expanded ? orders : orders.slice(0, collapsedCount);
    rows.innerHTML = visibleOrders.map(order => {
      const active = order.fulfillmentStatus === 'ACTIVE';
      return `
        <article>
          <header>
            <h3>${installmentPackage.name}</h3>
            <span class="status${active ? ' active' : ''}">${active ? '进行中' : '已结束'}</span>
          </header>
          <dl>
            <dt>订单编号</dt><dd>${order.applicationNo}</dd>
            <dt>下单时间</dt><dd>${order.createdAt}</dd>
          </dl>
        </article>`;
    }).join('');
    const remaining = orders.length - collapsedCount;
    expand.hidden = remaining <= 0;
    expand.setAttribute('aria-expanded', String(expanded));
    expand.querySelector('span').textContent = expanded ? '收起' : `展开剩余 ${remaining} 笔`;
  }
  expand.onclick = () => renderOrders(expand.getAttribute('aria-expanded') !== 'true');

  function showHome(state) {
    authError.hidden = state !== 'auth-error';
    home.hidden = state === 'auth-error';
    for (const panel of panels) panel.hidden = panel.id !== state;
    if (state === 'orders') renderOrders(false);
  }

  document.querySelector('#retry-auth').onclick = () => showHome('orders');
  document.querySelector('#retry-orders').onclick = event => {
    const button = event.currentTarget;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    button.textContent = '重试中';
    setTimeout(() => showHome('orders'), 700);
  };

  const state = new URLSearchParams(location.search).get('state');
  showHome(['empty', 'error', 'auth-error'].includes(state) ? state : 'orders');
})();
