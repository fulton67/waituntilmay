/* sie stock.v4 — "n of 100 left" above the title, live from Shopify; sold out strikes the price. v4: the run is 100 (50 more added 2026-11-30). */
/* Stock counter. Reads what is left straight from Shopify, so every sale counts
   down for everyone. At zero the counter goes, the price is struck through and
   "sold out" sits under it. ?left=N on the URL forces a number (preview/testing). */
(function(){
  var CFG = {domain:"ysrtvh-pa.myshopify.com",token:"9bd767fac22b11526b2413c5f3ac0ec7",variant:"gid://shopify/ProductVariant/49227493146807",total:100,api:"2026-07"};
  function apply(left, sold){
    var el = document.getElementById('stock'), prod = document.querySelector('.product');
    if(!el || !prod) return;
    var total = CFG.total;
    if(sold || left <= 0){
      el.hidden = true;
      prod.classList.add('is-sold');
      [].forEach.call(prod.querySelectorAll('.price,.sie-buy'), function(a){
        a.removeAttribute('href'); a.setAttribute('aria-disabled','true'); });
      var price = prod.querySelector('.price');
      if(price){ price.setAttribute('aria-label','sold out, was $80 usd');
        if(!prod.querySelector('.sold-out')){
          var p = document.createElement('p'); p.className = 'sold-out'; p.textContent = 'sold out';
          price.insertAdjacentElement('afterend', p); } }
      return;
    }
    left = Math.min(left, total);
    el.querySelector('.stock__t').textContent = total;
    el.classList.toggle('low', left / total <= 0.2);
    el.hidden = false;
    var n = el.querySelector('.stock__n');
    if(!animate()){                                    /* came over from videos: just show it */
      n.textContent = left;
      el.querySelector('.stock__fill').style.transition = 'none';
      el.style.setProperty('--stock-pct', (left / total * 100).toFixed(1) + '%');
      return;
    }
    var start = performance.now(), dur = 1100;
    el.style.setProperty('--stock-pct', '100%');
    requestAnimationFrame(function(){ requestAnimationFrame(function(){
      el.style.setProperty('--stock-pct', (left / total * 100).toFixed(1) + '%'); }); });
    (function tick(t){ var k = Math.min(1, (t - start) / dur); k = 1 - Math.pow(1 - k, 3);
      n.textContent = Math.round(total - (total - left) * k);
      if(k < 1) requestAnimationFrame(tick); })(start);
  }
  /* The countdown plays when the site is opened or refreshed, not when someone
     arrives from another page of the site (videos -> shop) or goes back. */
  function animate(){
    var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    var type = nav ? nav.type : 'navigate';
    if(type === 'reload') return true;
    if(type === 'back_forward') return false;
    var ref = document.referrer;
    try { if(ref && new URL(ref).host === location.host) return false; } catch(e){}
    return true;
  }
  var CSS="/* ---- stock: \"n of 50 left\" above the title; sold out strikes the price ---- */\n.stock{ width:min(240px,64vw); margin:0 auto calc(var(--base,16px)*1.1); text-align:center; }\n.stock[hidden]{ display:none; }\n.stock__text{ margin:0 0 9px; font-size:12px; letter-spacing:.02em; text-transform:lowercase; color:var(--fg-2,#9a9a9a); }\n.stock__n{ color:#fff; font-weight:500; font-variant-numeric:tabular-nums; }\n.stock__bar{ height:3px; border-radius:3px; background:rgba(255,255,255,.14); overflow:hidden; }\n.stock__fill{ display:block; height:100%; width:var(--stock-pct,100%); background:#fff; border-radius:3px;\n  transition:width 1.2s cubic-bezier(.2,.8,.2,1); }\n.stock.low .stock__fill{ background:#e3262b; }\n.stock.low .stock__n{ color:#e3262b; }\n\n/* sold out: the price stays, struck through in red, \"sold out\" under it; buy goes */\n.product.is-sold .price{ position:relative; pointer-events:none; cursor:default; }\n.product.is-sold .price::after{ content:\"\"; position:absolute; left:10%; right:10%; top:50%;\n  height:2px; background:#e3262b; transform:rotate(-8deg); border-radius:2px; }\n.product.is-sold .sie-buy{ display:none; }\n.sold-out{ margin:10px 0 0; text-align:center; font:500 12px/1 var(--type-family,inherit);\n  letter-spacing:.06em; text-transform:lowercase; color:#e3262b; }";

  function mount(){
    if(!document.getElementById('sie-stock-css')){
      var s=document.createElement('style'); s.id='sie-stock-css'; s.textContent=CSS; document.head.appendChild(s); }
    if(document.getElementById('stock')) return;
    var h=document.querySelector('.product .title'); if(!h) return;
    var d=document.createElement('div'); d.className='stock'; d.id='stock'; d.hidden=true; d.setAttribute('aria-live','polite');
    d.innerHTML='<p class="stock__text"><span class="stock__n">50</span> of <span class="stock__t">50</span> left</p><div class="stock__bar"><span class="stock__fill"></span></div>';
    h.parentNode.insertBefore(d,h);
  }
  function load(){
    mount();
    var force = new URLSearchParams(location.search).get('left');
    if(force !== null){ apply(+force, +force <= 0); return; }
    var q = '{ node(id:"' + CFG.variant + '"){ ... on ProductVariant { availableForSale quantityAvailable product { totalInventory } } } }';
    fetch('https://' + CFG.domain + '/api/' + CFG.api + '/graphql.json', {
      method:'POST',
      headers:{ 'Content-Type':'application/json', 'X-Shopify-Storefront-Access-Token': CFG.token },
      body: JSON.stringify({ query: q })
    }).then(function(r){ return r.json(); }).then(function(j){
      var v = j && j.data && j.data.node;
      if(v && v.availableForSale === false){ apply(0, true); return; }
      /* product.totalInventory is live; variant quantityAvailable lags behind sales. One variant, so they mean the same thing. */
      var n = v && v.product && typeof v.product.totalInventory === 'number' ? v.product.totalInventory
            : (v && typeof v.quantityAvailable === 'number' ? v.quantityAvailable : null);
      if(n !== null){ apply(n, n <= 0); return; }
      /* Shopify didn't say how many: leave the counter hidden */
    }).catch(function(){});
  }
  if(document.readyState !== 'loading') load(); else document.addEventListener('DOMContentLoaded', load);
})();
