const ORDER_KEY = "battery_order_demo_v1";

// The package page sets its own back link during initialization.
if (location.hash === '#preview') {
  document.addEventListener('DOMContentLoaded', () => {
    const back = document.querySelector('.page-back');
    back.setAttribute('aria-label', '返回单页预览');
    if (back instanceof HTMLAnchorElement) back.href = './preview.html';
    else back.onclick = () => location.replace('./preview.html');
  });
}

// One 90-day package is used by both the guided flows and standalone previews.
const installmentPackage = {
  id: 'installment', name: '优享换电季卡', days: 90, voltage: '60V', capacity: '30Ah',
  periods: 3, principal: 730, serviceFee: 26,
  get price() { return this.principal + this.serviceFee; },
  get paymentPerPeriod() { return this.price / this.periods; },
};

function saveOrderNumber(orderNo) {
  localStorage.setItem(ORDER_KEY, JSON.stringify({ orderNo }));
}

function readOrder() {
  // Use the shared plan for prices and periods, including for previously saved orders.
  try {
    const stored = JSON.parse(localStorage.getItem(ORDER_KEY));
    return stored || {};
  } catch {
    // Standalone previews also work without a saved order.
  }
  return {};
}

function updateAmountText(selector, value) {
  const el = document.querySelector(selector);
  if (el) {
    el.textContent = value;
  }
}

function go(url) {
  window.location.href = url;
}

function toFixedAmount(num) {
  return Number(num).toFixed(2);
}

function showToast(text) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = text;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 2200);
}
