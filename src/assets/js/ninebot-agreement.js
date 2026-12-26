document.querySelector('.rules-content').innerHTML = `<h2 id="agreement-title" class="agreement-title" data-field="agreement"></h2>
<p>本协议由您与河北乐学数字科技有限公司（以下简称“服务商”）订立，适用于您通过「优享分期」办理的本笔订单。</p>
<p>请您在办理前仔细阅读本协议，尤其是有关<strong>分期金额、扣款日期、自动扣款授权<span data-vehicle-only hidden>及逾期锁车与车辆归还</span></strong>的条款。如有疑问，请在确认前向服务商咨询。</p>

<h2>1. 服务内容</h2>
<p>1.1 您在 <span data-field="store"></span> 购买「<span data-field="name"></span>」，选择分期付款，订单编号为 <span data-field="number"></span>。</p>
<p>1.2 服务商根据本订单生成分期计划，为您提供账单查询和主动缴费服务，并在您另行授权后通过支付宝发起自动扣款。</p>

<h2>2. 费用与分期安排</h2>
<p>2.1 合约总金额为商品金额与服务费之和。您同意按下表约定的金额和期数分期支付。</p>
<div class="package-scroll">
  <table class="mini-package-table" aria-label="订单费用及期数">
    <thead>
      <tr><th scope="col">商品金额</th><th scope="col">服务费</th><th scope="col">合约总金额</th><th scope="col">套餐期数<br>（月）</th></tr>
    </thead>
    <tbody>
      <tr>
        <td data-field="principal"></td>
        <td data-field="fee"></td>
        <td><span data-field="contractAmount"></span>元</td>
        <td data-field="periods"></td>
      </tr>
    </tbody>
  </table>
</div>
<p>2.2 本订单<span data-field="periodAmount"></span>。各期金额计算至分，不能均分的差额计入最后一期。您可在订单确认页点击「每期金额」右侧的金额，核对各期应付金额和到期日。</p>

<h2>3. 首期支付与扣款授权</h2>
<p>3.1 办理当日，您应在支付宝支付首期款项 <strong data-field="periodYuan"></strong>。首期款项已计入合约总金额。</p>
<p>3.2 请在支付宝芝麻GO开通页核对扣款计划，阅读《芝麻GO服务使用须知》和《付款授权服务协议》，点击「同意协议 先享优惠」完成授权。仅确认本协议不会开通自动扣款。</p>
<p>3.3 自 <strong data-field="secondDue"></strong> 起，服务商于<strong>每月 <span data-field="billingDay"></span> 日</strong>按分期计划向支付宝发起扣款，扣款金额以该期尚未缴清的金额为限，直至本订单全部结清。</p>
<p>3.4 若提前退出芝麻GO，您需退回已享优惠。</p>

<h2>4. 主动缴费与账单核对</h2>
<p>4.1 您可在小程序「我的订单」中查看各期账单，并通过「去缴费」主动支付当期款项。<strong>已缴清的账单不再重复扣款。</strong></p>
<p>4.2 如自动扣款未成功，请核对支付宝交易记录及本订单的「缴费记录」。确认当期款项尚未支付后，请及时补缴。</p>

<h2>5. 订单变更、退款与异议处理</h2>
<p>5.1 如需变更订单、取消交易或申请退款，请向下单门店提出申请。涉及分期金额调整的，请与服务商核对已缴金额、退款金额和剩余应付款项。</p>
<p>5.2 如支付宝已扣款但账单仍显示待缴费，或您对扣款金额有异议，请保留订单编号及支付凭证，联系服务商核实。核实期间请勿重复付款。</p>

<h2>6. 用户确认</h2>
<p>6.1 您确认已核对订单信息及分期计划，并同意按约定日期足额支付各期款项。</p>
<p>6.2 您在协议阅读页点击「我已阅读并同意」，即表示您已阅读、理解并接受本协议条款。</p>

<section data-vehicle-only hidden>
  <h2>7. 逾期锁车及车辆归还规则</h2>
  <div class="overdue-rules">
    <p><strong>逾期认定</strong>超过账单约定的缴费期限仍未缴清当期费用，视为逾期。您可在「我的订单」中核对账单并补缴。</p>
    <p><strong>车辆锁定</strong>逾期未缴清且达到协议约定的处理条件后，车辆将被锁定，无法继续骑行。</p>
    <p><strong>车辆归还</strong>您须按约定归还车辆。请与服务商确认车辆交接的时间、地点和方式。</p>
    <p><strong>费用结算</strong>归还车辆时，请与服务商核对已缴金额及剩余应付款项。如有异议，请保留缴费凭证并联系服务商核实。</p>
  </div>
</section>`;
