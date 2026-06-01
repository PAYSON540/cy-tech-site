/* ChongYue Tech 独立站 共享脚本 v1.1 - 纯原生 JS + Formspree 真实收件 */
(function(){
  'use strict';

  // ============================================================
  // ⚙️ 询盘收件配置 —— 上线前只需修改这一行
  //   1. 打开 https://formspree.io 用销售邮箱注册并登录
  //   2. New Form -> 拿到形如 https://formspree.io/f/abcdwxyz 的地址
  //   3. 把下面 'YOUR_FORM_ID' 替换成你的 ID（即 /f/ 后面那串）
  //   4. 首次提交后 Formspree 会发一封确认邮件，点确认后即正式生效
  // ============================================================
  var FORMSPREE_ENDPOINT = 'https://formspree.io/f/xredwkva';

  // ===== 移动端汉堡菜单 =====
  document.addEventListener('click', function(e){
    if(e.target.closest('.hamburger')){
      var nav = document.querySelector('.nav');
      if(nav) nav.classList.toggle('open');
    }
  });

  // ===== Nav 当前页高亮（按 body data-page 匹配 a data-page）=====
  var page = document.body.dataset.page;
  if(page){
    document.querySelectorAll('.nav a').forEach(function(a){
      if(a.dataset.page === page) a.classList.add('active');
    });
  }

  // ===== RFQ Modal =====
  function openRFQ(opts){
    opts = opts || {};
    var modal = document.getElementById('rfq-modal');
    if(!modal){
      // 动态创建
      modal = document.createElement('div');
      modal.id = 'rfq-modal';
      modal.className = 'modal-overlay';
      modal.innerHTML = ''
        + '<div class="modal" role="dialog" aria-modal="true">'
        + '  <button class="modal-close" data-close-rfq aria-label="Close">×</button>'
        + '  <h3>Request OEM/ODM Quote</h3>'
        + '  <p class="lead">Tell us about your product line. We reply within 24h on workdays.</p>'
        + '  <form id="rfq-form" novalidate>'
        + '    <div class="form-row">'
        + '      <div class="form-field"><label>Model of Interest</label>'
        + '        <select name="model" id="rfq-model">'
        + '          <option value="">-- Choose a model --</option>'
        + '          <option value="X01 Ultra Pro">X01 Ultra Pro (Vision Camera)</option>'
        + '          <option value="XK One Mac">XK One Mac (Electrochromic)</option>'
        + '          <option value="M02">M02 (Open-ear Audio)</option>'
        + '          <option value="Q01">Q01 (Outdoor Sport)</option>'
        + '          <option value="W640">W640 (W-Series Premium)</option>'
        + '          <option value="T01 Blue-Light">T01 Blue-Light (Office)</option>'
        + '          <option value="JS-01Pro">JS-01Pro (Translator)</option>'
        + '          <option value="K01 Vision Lite">K01 Vision Lite (Entry Camera)</option>'
        + '          <option value="Multiple / OEM">Multiple SKUs / Custom OEM</option>'
        + '        </select></div>'
        + '      <div class="form-field"><label>Target Market</label>'
        + '        <select name="market"><option value="">--</option>'
        + '          <option>United States</option><option>Europe (EU)</option><option>United Kingdom</option>'
        + '          <option>Middle East</option><option>Southeast Asia</option><option>Latin America</option>'
        + '          <option>Africa</option><option>Other</option>'
        + '        </select></div>'
        + '    </div>'
        + '    <div class="form-row">'
        + '      <div class="form-field"><label>Monthly Volume</label>'
        + '        <select name="volume"><option value="">--</option>'
        + '          <option>50 - 200 pcs</option><option>200 - 500 pcs</option>'
        + '          <option>500 - 2,000 pcs</option><option>2,000 - 10,000 pcs</option>'
        + '          <option>10,000+ pcs</option>'
        + '        </select></div>'
        + '      <div class="form-field"><label>Target FOB Range (USD)</label>'
        + '        <input type="text" name="fob" placeholder="e.g. $25 - $35"></div>'
        + '    </div>'
        + '    <div class="form-row">'
        + '      <div class="form-field"><label>Your Name</label>'
        + '        <input type="text" name="name" required placeholder="Full name"></div>'
        + '      <div class="form-field"><label>Company</label>'
        + '        <input type="text" name="company" placeholder="Brand / Importer"></div>'
        + '    </div>'
        + '    <div class="form-row">'
        + '      <div class="form-field"><label>Email *</label>'
        + '        <input type="email" name="email" required placeholder="you@brand.com"></div>'
        + '      <div class="form-field"><label>WhatsApp / Phone</label>'
        + '        <input type="text" name="phone" placeholder="+1 555 0100"></div>'
        + '    </div>'
        + '    <div class="form-field full"><label>Project Description</label>'
        + '      <textarea name="msg" placeholder="Brand customization, packaging, certification (FCC/CE/RoHS), test order plan…"></textarea>'
        + '      <span class="hint">Your details are sent securely to our sales team. We reply within 24h on workdays.</span></div>'
        + '    <button type="submit" class="btn btn-primary btn-lg btn-block form-submit">Submit RFQ <span class="arr">→</span></button>'
        + '  </form>'
        + '</div>';
      document.body.appendChild(modal);
    }
    // 预填型号
    if(opts.model){
      var sel = modal.querySelector('#rfq-model');
      if(sel){
        // 找匹配项
        for(var i=0;i<sel.options.length;i++){
          if(sel.options[i].value === opts.model){ sel.selectedIndex = i; break; }
        }
      }
    }
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeRFQ(){
    var m = document.getElementById('rfq-modal');
    if(m){ m.classList.remove('open'); document.body.style.overflow=''; }
  }

  // 点击触发
  document.addEventListener('click', function(e){
    var trig = e.target.closest('[data-rfq]');
    if(trig){
      e.preventDefault();
      openRFQ({ model: trig.dataset.model || '' });
      return;
    }
    if(e.target.matches('[data-close-rfq]') || e.target.classList.contains('modal-overlay')){
      closeRFQ();
    }
  });
  document.addEventListener('keydown', function(e){ if(e.key==='Escape') closeRFQ(); });

  // 表单提交（Formspree 真实收件，AJAX 不跳转）
  document.addEventListener('submit', function(e){
    if(e.target.id !== 'rfq-form' && e.target.id !== 'contact-form') return;
    e.preventDefault();
    var form = e.target;
    var name = form.querySelector('[name="name"]');
    var email = form.querySelector('[name="email"]');
    if(!name || !name.value.trim() || !email || !email.value.trim()){
      showToast('Please fill in Name and Email', true);
      return;
    }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)){
      showToast('Please enter a valid email', true);
      return;
    }

    // 未配置 endpoint 时给出明确提示（避免静默失败）
    if(FORMSPREE_ENDPOINT.indexOf('YOUR_FORM_ID') !== -1){
      showToast('Form endpoint not configured yet — see assets/site.js', true);
      return;
    }

    var btn = form.querySelector('.form-submit');
    var btnHtml = btn ? btn.innerHTML : '';
    if(btn){ btn.disabled = true; btn.innerHTML = 'Sending…'; }

    var data = new FormData(form);
    // 邮件主题里带上来源，方便销售在收件箱里区分
    var src = (form.id === 'rfq-form') ? 'RFQ Modal' : 'Contact Page';
    data.append('_subject', 'New RFQ from CY-Tech site (' + src + ')');
    data.append('_source', src);

    fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      body: data,
      headers: { 'Accept': 'application/json' }
    }).then(function(res){
      if(res.ok){
        showToast('Thank you — RFQ received. We will reply within 24h.');
        form.reset();
        setTimeout(closeRFQ, 1400);
      } else {
        res.json().then(function(d){
          var msg = (d && d.errors && d.errors.length) ? d.errors[0].message : 'Submission failed, please email us directly.';
          showToast(msg, true);
        }).catch(function(){
          showToast('Submission failed, please email us directly.', true);
        });
      }
    }).catch(function(){
      showToast('Network error — please email us directly.', true);
    }).then(function(){
      if(btn){ btn.disabled = false; btn.innerHTML = btnHtml; }
    });
  });

  function showToast(msg, err){
    var t = document.getElementById('toast');
    if(!t){ t = document.createElement('div'); t.id='toast'; t.className='toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.style.background = err ? '#b3261e' : '#111';
    t.classList.add('show');
    clearTimeout(window.__toastT);
    window.__toastT = setTimeout(function(){ t.classList.remove('show'); }, 3200);
  }

  // ===== 产品集合页过滤 =====
  document.addEventListener('click', function(e){
    var chip = e.target.closest('.filter-chip[data-filter]');
    if(!chip) return;
    var grp = chip.parentElement;
    grp.querySelectorAll('.filter-chip').forEach(function(c){ c.classList.remove('active'); });
    chip.classList.add('active');
    var f = chip.dataset.filter;
    document.querySelectorAll('[data-cat]').forEach(function(card){
      card.style.display = (f==='all' || card.dataset.cat.split(',').indexOf(f)>=0) ? '' : 'none';
    });
  });

  // ===== 产品详情页缩略图切换 =====
  document.addEventListener('click', function(e){
    var t = e.target.closest('.pd-thumb');
    if(!t) return;
    var main = document.querySelector('.pd-main-img img');
    var src = t.querySelector('img');
    if(main && src){
      main.src = src.src;
      main.alt = src.alt;
      t.parentElement.querySelectorAll('.pd-thumb').forEach(function(x){ x.classList.remove('active'); });
      t.classList.add('active');
    }
  });

  // 暴露给页面手动调用
  window.CY = { openRFQ: openRFQ, closeRFQ: closeRFQ, showToast: showToast };
})();
