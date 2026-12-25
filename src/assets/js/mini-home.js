// 两个业务按订单折叠，共用列表底部的展开入口。
function renderOrderList(orders, renderRow) {
  const rows = document.getElementById('order-rows');
  const toggle = document.querySelector('.expand-orders');
  const limit = 2;
  const remaining = Math.max(0, orders.length - limit);

  function show(expanded) {
    rows.innerHTML = (expanded ? orders : orders.slice(0, limit)).map(renderRow).join('');
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.querySelector('span').textContent = expanded ? '收起' : `展开剩余 ${remaining} 笔`;
  }

  toggle.hidden = remaining === 0;
  toggle.onclick = () => show(toggle.getAttribute('aria-expanded') !== 'true');
  show(false);
}

(() => {
  const questions = document.querySelectorAll('.faq button');
  for (const button of questions) {
    button.onclick = () => {
      for (const question of questions) {
        const open = question === button && question.getAttribute('aria-expanded') !== 'true';
        question.setAttribute('aria-expanded', String(open));
        document.getElementById(question.getAttribute('aria-controls')).setAttribute('aria-hidden', String(!open));
      }
    };
  }
})();
