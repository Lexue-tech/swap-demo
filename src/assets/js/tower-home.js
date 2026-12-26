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

  function orderRow(order) {
    const active = order.fulfillmentStatus === 'ACTIVE';
    return `
      <article>
        <header>
          <h3>${installmentPackage.name}</h3>
          <span class="status${active ? ' active' : ''}">${active ? '进行中' : '已结束'}</span>
        </header>
        <dl>
          <div class="mini-row"><dt>订单编号</dt><dd>${order.applicationNo}</dd></div>
          <div class="mini-row"><dt>下单时间</dt><dd>${order.createdAt}</dd></div>
        </dl>
      </article>`;
  }

  function showHome(state) {
    authError.hidden = state !== 'auth-error';
    document.getElementById('auth-actions').hidden = authError.hidden;
    home.hidden = !authError.hidden;
    for (const panel of panels) panel.hidden = panel.id !== state;
    if (state === 'orders') renderOrderList(orders, orderRow);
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
