/* CY-Tech — Rokid-inspired site JS (native, no deps) */
(function(){
  "use strict";

  /* ---------- mobile nav ---------- */
  var burger = document.querySelector('.hamburger');
  var nav = document.querySelector('.nav');
  if(burger && nav){
    burger.addEventListener('click', function(){ nav.classList.toggle('open'); });
    nav.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click', function(){ nav.classList.remove('open'); });
    });
  }

  /* ---------- scroll reveal ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window && reveals.length){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, {threshold:.14, rootMargin:'0px 0px -40px 0px'});
    reveals.forEach(function(el){ io.observe(el); });
  } else {
    reveals.forEach(function(el){ el.classList.add('in'); });
  }

  /* ---------- product gallery thumbnail switch ---------- */
  var mainStage = document.querySelector('.pd-main-img');
  var mainImg = mainStage ? mainStage.querySelector('img') : null;
  var thumbs = document.querySelectorAll('.pd-thumb');
  /* product renders shot on a pure-black background — need dark stage, no multiply */
  var BLACK_BG = [
    'H227c768390214ac3a2e34563dbf2721ar',
    'H26b1177cab5841bdb969e5a32b9cc2d41',
    'H2174cfc408914e4ca3264f92e832f6f1W'
  ];
  function isBlackBg(src){ return BLACK_BG.some(function(k){ return src.indexOf(k) !== -1; }); }
  if(mainStage && mainImg && thumbs.length){
    thumbs.forEach(function(t){
      t.addEventListener('click', function(){
        var img = t.querySelector('img');
        if(!img) return;
        var src = img.getAttribute('src');
        mainImg.src = src;
        mainImg.alt = img.getAttribute('alt') || '';
        mainStage.classList.toggle('dark-bg', isBlackBg(src));
        thumbs.forEach(function(x){ x.classList.remove('active'); });
        t.classList.add('active');
      });
    });
  }

  /* ---------- products page filter ---------- */
  var chips = document.querySelectorAll('.filter-chip');
  var cards = document.querySelectorAll('[data-cat]');
  if(chips.length && cards.length){
    chips.forEach(function(chip){
      chip.addEventListener('click', function(){
        var f = chip.getAttribute('data-filter');
        chips.forEach(function(c){ c.classList.remove('active'); });
        chip.classList.add('active');
        cards.forEach(function(card){
          var cat = card.getAttribute('data-cat') || '';
          card.style.display = (f === 'all' || cat.indexOf(f) !== -1) ? '' : 'none';
        });
      });
    });
  }

  /* ---------- RFQ model prefill (carry model into contact form) ---------- */
  document.querySelectorAll('[data-rfq]').forEach(function(el){
    el.addEventListener('click', function(){
      var m = el.getAttribute('data-model');
      if(m){ try{ sessionStorage.setItem('cy_rfq_model', m); }catch(e){} }
    });
  });
  var modelSelect = document.querySelector('select[name="model"]');
  if(modelSelect){
    try{
      var saved = sessionStorage.getItem('cy_rfq_model');
      if(saved){
        var found = false;
        for(var i=0;i<modelSelect.options.length;i++){
          if(modelSelect.options[i].value === saved || modelSelect.options[i].text === saved){
            modelSelect.selectedIndex = i; found = true; break;
          }
        }
        if(!found){
          var opt = document.createElement('option');
          opt.value = saved; opt.text = saved; opt.selected = true;
          modelSelect.appendChild(opt);
        }
        sessionStorage.removeItem('cy_rfq_model');
      }
    }catch(e){}
  }

})();
