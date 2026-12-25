(() => {
  const nav = document.querySelector('.store-nav');
  function updateNav() {
    nav.classList.toggle('compact', window.scrollY > 40);
  }
  updateNav();
  window.addEventListener('scroll', updateNav, { passive: true });

  function discountLabel({ price, original }) {
    const discount = Math.ceil(price / original * 100) / 10;
    return discount < 10 ? `<span>${discount.toFixed(1)} 折</span>` : '';
  }

  document.querySelector('#offers').innerHTML = ninebotCatalog.map(item => `
    <a class="offer" href="./checkout.html?product=${item.id}">
      <div class="offer-photo">
        <img class="${item.id}" src="${item.image}" alt="">
        <small>高德团购</small>
      </div>
      <div class="offer-info">
        <h3>${item.title}</h3>
        <p>${item.rating ? `<em>${item.rating}% 好评</em>` : ''}<span>每人限购 1 件</span>优惠不同享</p>
        <div class="offer-price"><small>¥</small>${item.price} <del>¥${item.original}</del>
          ${discountLabel(item)}
        </div>
        <em>立减 ${Number((item.original - item.price).toFixed(2))} 元</em>
      </div>
      <div class="buy"><small>已售 ${item.sold}</small><span class="orange">抢购</span></div>
    </a>`).join('');
})();
