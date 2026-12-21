/* 在线付款页（pay.html）：选择项目 → 微信支付 → 完成。

   本页只有前端。真正收款需要一个后端（例如腾讯云函数）保管商户密钥、向微信支付下单、
   接收支付结果通知。后端就绪后把下面的 PAY_API 改成它的地址即可，约定的接口：

     POST {PAY_API}/orders
       请求 { item, amount_fen?, quote_no?, note?, channel }      channel: native | h5 | jsapi
       返回 { order_no, description, amount_fen, expires_at,      expires_at: 毫秒时间戳
              code_url? | h5_url? | jsapi? }                       固定项目的金额以后端为准
     GET  {PAY_API}/orders/{order_no}
       返回 { status, paid_at?, transaction_id? }                 status: NOTPAY | SUCCESS | CLOSED

   PAY_API 为空时是演示模式：不联网，不会产生扣款，二维码也不是付款码。
   商户号、APIv3 密钥、证书都只能放在后端，不要写进本文件。 */
(function () {
  'use strict';

  var PAY_API = '';
  var DEMO = !PAY_API;
  var PAYEE = '思洛沃奇科技（佛山）有限公司';
  var ORDER_MINUTES = 15;
  var POLL_MS = 3000;

  // 示例项目和示例价格，上线前换成真实的。金额单位：分。
  var ITEMS = [
    { id: 'diagnosis', name: '需求诊断', desc: '一次线上沟通，加一份书面诊断：先做什么、怎么做、大概多少投入。', fen: 199900 },
    { id: 'trial', name: 'AI 员工试用月', desc: '按一个岗位配置 AI 员工，试用一个月，月底给出工作量和效果数据。', fen: 499900 },
    { id: 'quote', name: '按报价单付款', desc: '已经拿到报价单或合同的，填写单号和金额付款。', fen: 0, custom: true }
  ];

  var app = document.getElementById('pay-app');
  var stepsEl = document.getElementById('pay-steps');
  if (!app) return;

  var state = {
    view: 'select',          // select | pay | done | closed
    itemId: ITEMS[0].id,
    quoteNo: '', amountText: '', note: '',
    channel: detectChannel(),
    order: null,             // { order_no, description, amount_fen, expires_at, code_url, ... }
    expired: false, busy: false, error: '', receipt: null
  };
  var tick = null, poll = null;

  function detectChannel() {
    var ua = navigator.userAgent || '';
    if (/MicroMessenger/i.test(ua)) return 'jsapi';
    if (/Android|iPhone|iPad|iPod|HarmonyOS|Mobile/i.test(ua)) return 'h5';
    return 'native';
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function yuan(fen) {
    var s = (fen / 100).toFixed(2).split('.');
    return s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + s[1];
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function stamp(ms) {
    var d = new Date(ms);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  }
  function item() { return ITEMS.filter(function (i) { return i.id === state.itemId; })[0]; }

  // 金额输入 → 分；不合法返回 0。
  function parseFen(text) {
    var t = String(text).replace(/[,，\s¥￥]/g, '');
    if (!/^\d{1,8}(\.\d{1,2})?$/.test(t)) return 0;
    return Math.round(parseFloat(t) * 100);
  }
  function payable() { var it = item(); return it.custom ? parseFen(state.amountText) : it.fen; }

  var WX_ICON = '<svg class="wx" viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="6" fill="#07c160"/><path d="M6.6 12.4l3.4 3.3 7.4-7.6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function qrSvg(text) {
    var q = qrcode(0, 'M');
    q.addData(text, 'Byte');
    q.make();
    var n = q.getModuleCount(), d = '';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + c + ' ' + r + 'h1v1h-1z';
    return '<svg class="qr" viewBox="-2 -2 ' + (n + 4) + ' ' + (n + 4) + '" role="img" aria-label="微信支付二维码" shape-rendering="crispEdges"><rect x="-2" y="-2" width="' + (n + 4) + '" height="' + (n + 4) + '" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
  }

  /* ---------- 后端调用（演示模式下在本地模拟） ---------- */

  function createOrder() {
    var it = item();
    var body = { item: it.id, channel: state.channel, note: state.note };
    if (it.custom) { body.amount_fen = payable(); body.quote_no = state.quoteNo; }
    if (DEMO) {
      var d = new Date();
      var no = 'SW' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds()) + Math.floor(1000 + Math.random() * 9000);
      return Promise.resolve({
        order_no: no,
        description: it.custom && state.quoteNo ? it.name + '（' + state.quoteNo + '）' : it.name,
        amount_fen: payable(),
        expires_at: Date.now() + ORDER_MINUTES * 60000,
        code_url: 'weixin://wxpay/bizpayurl?pr=DEMO-' + no
      });
    }
    return fetch(PAY_API + '/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error('下单失败（' + r.status + '）'); return r.json(); });
  }
  function queryOrder(no) {
    if (DEMO) return Promise.resolve({ status: 'NOTPAY' });
    return fetch(PAY_API + '/orders/' + encodeURIComponent(no)).then(function (r) { return r.json(); });
  }

  /* ---------- 流程 ---------- */

  function stopTimers() { clearInterval(tick); clearInterval(poll); tick = poll = null; }

  function startPay() {
    if (state.busy) return;
    var it = item();
    if (it.custom && !payable()) { state.error = '请填写付款金额，例如 12000 或 12000.00。'; render(); focus('pay-amount'); return; }
    state.busy = true; state.error = ''; render();
    createOrder().then(function (o) {
      state.order = o; state.expired = false; state.busy = false; state.view = 'pay';
      render(); watch();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }).catch(function (e) {
      state.busy = false; state.error = (e && e.message) || '下单失败，请稍后再试。'; render();
    });
  }

  function watch() {
    stopTimers();
    tick = setInterval(function () {
      if (!state.order || state.view !== 'pay') return stopTimers();
      if (Date.now() >= state.order.expires_at) { state.expired = true; stopTimers(); render(); return; }
      var el = document.getElementById('pay-left');
      if (el) el.textContent = leftText();
    }, 1000);
    poll = setInterval(check, POLL_MS);
  }
  function check() {
    if (!state.order || state.view !== 'pay') return;
    queryOrder(state.order.order_no).then(function (r) {
      if (r.status === 'SUCCESS') succeed(r);
      else if (r.status === 'CLOSED') { stopTimers(); state.view = 'closed'; render(); }
    }).catch(function () { /* 网络抖动：下一轮再查 */ });
  }
  function succeed(r) {
    stopTimers();
    state.receipt = { paid_at: (r && r.paid_at) || Date.now(), transaction_id: (r && r.transaction_id) || '' };
    state.view = 'done'; render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function leftText() {
    var s = Math.max(0, Math.round((state.order.expires_at - Date.now()) / 1000));
    return pad(Math.floor(s / 60)) + ':' + pad(s % 60);
  }
  function restart() { stopTimers(); state.order = null; state.receipt = null; state.expired = false; state.view = 'select'; render(); }

  // 手机上拉起微信：H5 支付跳转到微信给的地址；微信内用 JSAPI 调起收银台。
  function launch() {
    if (DEMO) { toast('演示模式：这里会拉起微信的付款界面'); return; }
    var o = state.order;
    if (state.channel === 'h5' && o.h5_url) { location.href = o.h5_url; return; }
    if (state.channel === 'jsapi' && o.jsapi && window.WeixinJSBridge) {
      window.WeixinJSBridge.invoke('getBrandWCPayRequest', o.jsapi, function () { check(); });
    }
  }

  /* ---------- 界面 ---------- */

  function render() {
    var step = state.view === 'closed' ? 'pay' : state.view, seen = true;
    [].forEach.call(stepsEl.children, function (li) {
      var cur = li.getAttribute('data-step') === step;
      li.className = cur ? 'on' : seen ? 'past' : '';
      if (cur) { seen = false; li.setAttribute('aria-current', 'step'); } else li.removeAttribute('aria-current');
    });
    app.innerHTML = (DEMO ? demoNote() : '') + ({ select: viewSelect, pay: viewPay, done: viewDone, closed: viewClosed }[state.view])();
    demoBar();
  }

  function demoNote() {
    return '<p class="pay-demo-note"><b>演示页面</b>项目和价格都是示例，不会产生真实扣款，二维码也不是付款码。</p>';
  }

  function viewSelect() {
    var it = item(), fen = payable();
    var cards = ITEMS.map(function (i) {
      var on = i.id === state.itemId;
      return '<label class="pay-item' + (on ? ' on' : '') + '">' +
        '<input type="radio" name="pay-item" value="' + i.id + '"' + (on ? ' checked' : '') + '>' +
        '<span class="pay-item-name">' + esc(i.name) + '</span>' +
        '<span class="pay-item-desc">' + esc(i.desc) + '</span>' +
        '<span class="pay-item-price">' + (i.custom ? '金额按报价单' : '<i>¥</i>' + yuan(i.fen)) + '</span>' +
        '</label>';
    }).join('');
    var custom = it.custom ?
      '<div class="pay-fields">' +
        '<label class="pay-field"><span>报价单或合同编号</span><input id="pay-quote" type="text" maxlength="40" autocomplete="off" placeholder="例如 SW-Q-2026-018" value="' + esc(state.quoteNo) + '"></label>' +
        '<label class="pay-field"><span>付款金额（元）</span><input id="pay-amount" type="text" inputmode="decimal" maxlength="12" autocomplete="off" placeholder="0.00" value="' + esc(state.amountText) + '"></label>' +
      '</div>' : '';
    return '<div class="pay-grid">' +
      '<div class="pay-card pay-pad">' +
        '<h2 class="pay-h">选择付款项目</h2>' +
        '<div class="pay-items" role="radiogroup" aria-label="付款项目">' + cards + '</div>' + custom +
        '<label class="pay-field"><span>备注（选填）</span><input id="pay-note" type="text" maxlength="60" autocomplete="off" placeholder="公司名称或联系人，方便我们对上这笔款" value="' + esc(state.note) + '"></label>' +
      '</div>' +
      '<aside class="pay-card pay-pad pay-side">' +
        '<h2 class="pay-h">订单</h2>' +
        '<dl class="pay-rows"><div><dt>项目</dt><dd>' + esc(it.name) + '</dd></div><div><dt>收款方</dt><dd>' + esc(PAYEE) + '</dd></div><div><dt>支付方式</dt><dd class="pay-wx">' + WX_ICON + '微信支付</dd></div></dl>' +
        '<div class="pay-total"><span>应付金额</span><b id="pay-total"><i>¥</i>' + (fen ? yuan(fen) : '0.00') + '</b></div>' +
        (state.error ? '<p class="pay-error" role="alert">' + esc(state.error) + '</p>' : '') +
        '<button class="pay-btn" id="pay-go" type="button"' + (state.busy ? ' disabled' : '') + '>' + WX_ICON + (state.busy ? '正在生成订单…' : '微信支付') + '</button>' +
        '<p class="pay-fine">点击后生成订单，' + ORDER_MINUTES + ' 分钟内完成付款即可。</p>' +
      '</aside>' +
    '</div>';
  }

  function summary() {
    var o = state.order;
    return '<div class="pay-sum">' +
      '<p class="pay-sum-label">应付金额</p>' +
      '<p class="pay-amount"><i>¥</i>' + yuan(o.amount_fen) + '</p>' +
      '<dl class="pay-rows"><div><dt>项目</dt><dd>' + esc(o.description) + '</dd></div><div><dt>订单号</dt><dd class="pay-mono">' + esc(o.order_no) + '</dd></div><div><dt>收款方</dt><dd>' + esc(PAYEE) + '</dd></div>' +
      (state.note ? '<div><dt>备注</dt><dd>' + esc(state.note) + '</dd></div>' : '') + '</dl>' +
      '<button class="pay-link" id="pay-back" type="button">‹ 返回修改</button>' +
    '</div>';
  }

  function viewPay() {
    var o = state.order, right;
    if (state.expired) {
      right = '<div class="pay-scan"><div class="pay-qr off">' + qrSvg(o.code_url) + '<div class="pay-qr-mask"><b>订单已超时</b><button class="pay-btn small" id="pay-renew" type="button">重新生成</button></div></div>' +
        '<p class="pay-scan-tip">超过 ' + ORDER_MINUTES + ' 分钟没有付款，订单自动关闭，没有扣款。</p></div>';
    } else if (state.channel === 'native') {
      right = '<div class="pay-scan">' +
        '<p class="pay-scan-title">' + WX_ICON + '微信扫码支付</p>' +
        '<div class="pay-qr">' + qrSvg(o.code_url) + '</div>' +
        '<p class="pay-wait"><span class="pay-dot"></span>等待付款，剩余 <b id="pay-left">' + leftText() + '</b></p>' +
        '<ol class="pay-how"><li>打开手机微信</li><li>右上角「+」里点「扫一扫」</li><li>在手机上确认付款</li></ol>' +
        '<p class="pay-scan-tip">付款成功后，这个页面会自动跳到结果页。</p>' +
      '</div>';
    } else {
      var inWx = state.channel === 'jsapi';
      right = '<div class="pay-scan">' +
        '<p class="pay-scan-title">' + WX_ICON + '微信支付</p>' +
        '<button class="pay-btn" id="pay-launch" type="button">' + (inWx ? '立即支付 ¥' + yuan(o.amount_fen) : '打开微信付款 ¥' + yuan(o.amount_fen)) + '</button>' +
        '<p class="pay-wait"><span class="pay-dot"></span>等待付款，剩余 <b id="pay-left">' + leftText() + '</b></p>' +
        '<p class="pay-scan-tip">' + (inWx ? '点击后弹出微信收银台，输入密码或验证指纹即可。' : '点击后跳转到微信完成付款，付完回到这个页面。') + '</p>' +
        '<button class="pay-link" id="pay-check" type="button">我已完成付款</button>' +
      '</div>';
    }
    return '<div class="pay-card pay-checkout">' + summary() + right + '</div>';
  }

  function viewDone() {
    var o = state.order, r = state.receipt;
    return '<div class="pay-card pay-pad pay-result">' +
      '<div class="pay-ok" aria-hidden="true"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="#07c160"/><path d="M14 24.8l6.8 6.6L34.4 17" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
      '<h2 class="pay-h center">付款成功</h2>' +
      '<p class="pay-amount center"><i>¥</i>' + yuan(o.amount_fen) + '</p>' +
      '<dl class="pay-rows receipt"><div><dt>项目</dt><dd>' + esc(o.description) + '</dd></div><div><dt>订单号</dt><dd class="pay-mono">' + esc(o.order_no) + '</dd></div>' +
      (r.transaction_id ? '<div><dt>微信支付单号</dt><dd class="pay-mono">' + esc(r.transaction_id) + '</dd></div>' : '') +
      '<div><dt>付款时间</dt><dd>' + stamp(r.paid_at) + '</dd></div><div><dt>收款方</dt><dd>' + esc(PAYEE) + '</dd></div></dl>' +
      '<p class="pay-next">我们会在一个工作日内联系你安排后续。需要发票的话，把订单号和开票信息发到 <a href="mailto:victorwu@slothwatching.cn?subject=' + encodeURIComponent('开票 ' + o.order_no) + '">victorwu@slothwatching.cn</a>。</p>' +
      '<div class="pay-result-actions"><button class="pay-ghost" id="pay-copy" type="button">复制订单号</button><a class="btn" href="index.html">返回首页</a></div>' +
    '</div>';
  }

  function viewClosed() {
    return '<div class="pay-card pay-pad pay-result">' +
      '<h2 class="pay-h center">订单已关闭</h2>' +
      '<p class="pay-next center">这笔订单没有完成付款，也没有扣款。可以重新下单。</p>' +
      '<div class="pay-result-actions"><button class="pay-btn" id="pay-again" type="button">重新下单</button></div>' +
    '</div>';
  }

  /* ---------- 演示控制条（只在演示模式出现） ---------- */

  function demoBar() {
    var bar = document.getElementById('pay-demo-bar');
    if (!DEMO) return;
    if (!bar) { bar = document.createElement('div'); bar.id = 'pay-demo-bar'; bar.className = 'pay-demo-bar'; document.body.appendChild(bar); }
    var chans = [['native', '电脑扫码'], ['h5', '手机浏览器'], ['jsapi', '微信内']].map(function (c) {
      return '<button type="button" data-chan="' + c[0] + '"' + (state.channel === c[0] ? ' class="on"' : '') + '>' + c[1] + '</button>';
    }).join('');
    var sim = state.view === 'pay' && !state.expired ? '<span class="sep"></span><button type="button" data-sim="ok">模拟付款成功</button><button type="button" data-sim="late">模拟超时</button>' : '';
    bar.innerHTML = '<span class="lab">演示</span>' + chans + sim;
  }

  var toastTimer = null;
  function toast(text) {
    var t = document.getElementById('pay-toast');
    if (!t) { t = document.createElement('div'); t.id = 'pay-toast'; t.className = 'pay-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = text; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }
  function focus(id) { var el = document.getElementById(id); if (el) el.focus(); }

  /* ---------- 事件 ---------- */

  app.addEventListener('change', function (e) {
    if (e.target.name === 'pay-item') { state.itemId = e.target.value; state.error = ''; render(); if (item().custom) focus('pay-quote'); }
  });
  app.addEventListener('input', function (e) {
    var id = e.target.id;
    if (id === 'pay-quote') state.quoteNo = e.target.value.trim();
    else if (id === 'pay-note') state.note = e.target.value.trim();
    else if (id === 'pay-amount') {
      state.amountText = e.target.value;
      var fen = payable(), total = document.getElementById('pay-total');
      if (total) total.innerHTML = '<i>¥</i>' + (fen ? yuan(fen) : '0.00');
    }
  });
  app.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type === 'text') startPay();
  });
  app.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.id === 'pay-go' || b.id === 'pay-renew') startPay();
    else if (b.id === 'pay-back' || b.id === 'pay-again') restart();
    else if (b.id === 'pay-launch') launch();
    else if (b.id === 'pay-check') { if (DEMO) toast('演示模式：这里会向后端查询付款结果'); else check(); }
    else if (b.id === 'pay-copy') {
      var no = state.order.order_no;
      if (navigator.clipboard) navigator.clipboard.writeText(no).then(function () { toast('订单号已复制'); }, function () { toast(no); });
      else toast(no);
    }
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('#pay-demo-bar button'); if (!b) return;
    if (b.dataset.chan) { state.channel = b.dataset.chan; render(); }
    else if (b.dataset.sim === 'ok') succeed({ paid_at: Date.now(), transaction_id: '4200002026' + String(Date.now()).slice(-10) + '0000（示例）' });
    else if (b.dataset.sim === 'late') { state.order.expires_at = Date.now() - 1; state.expired = true; stopTimers(); render(); }
  });

  render();
})();
