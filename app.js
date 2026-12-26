(function () {
  'use strict';

  var mql = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduceMotion = mql.matches;
  /* Re-check on OS setting change so late toggles are respected.
     (No autoplay animations remain since the carousels were removed —
     GSAP entrances check this flag once at init.) */

  /* ---------- Toast (never alert) ---------- */
  var toastRegion = document.getElementById('toastRegion');
  function toast(msg, linkHref, linkText, ms) {
    if (!toastRegion) return;
    var t = document.createElement('div');
    t.className = 'toast flex items-center gap-[10px] [padding:12px_18px] [background:var(--primary-text)] [color:var(--background)] [border:1px_solid_var(--primary-text)] [box-shadow:0_12px_32px_rgba(23,21,18,.3)] [font-size:var(--caption)] font-medium [pointer-events:auto]';
    t.textContent = msg;
    if (linkHref) {
      var a = document.createElement('a');
      a.href = linkHref; a.textContent = linkText || 'Open';
      t.appendChild(document.createTextNode(' ')); t.appendChild(a);
    }
    toastRegion.appendChild(t);
    setTimeout(function () {
      t.classList.add('is-leaving');
      t.addEventListener('animationend', function () { t.remove(); });
      setTimeout(function () { if (t.parentNode) t.remove(); }, 450);
    }, ms || 3400);
  }


  /* Explicit map loading: retain a direct Maps link before the third-party iframe loads. */
  var mapBtn=document.getElementById('loadStoreMap'),storeMap=document.getElementById('storeMap');
  if(mapBtn&&storeMap)mapBtn.addEventListener('click',function(){
    storeMap.src=storeMap.dataset.src;storeMap.hidden=false;
    document.getElementById('storeMapPreview').hidden=true;
  });
  /* ---------- Year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Back to top ---------- */
  var backTop = document.getElementById('backTop');
  if (backTop) backTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* ============================================================
     MOBILE MENU — same-document View Transition API when available,
     graceful CSS grid-rows fallback otherwise.
     ============================================================ */
  var menuBtn = document.getElementById('menuBtn');
  var mobileNav = document.getElementById('mobileNav');

  function applyMenu(open) {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileNav.classList.toggle('is-open', open);
    mobileNav.inert=!open;
    mobileNav.setAttribute('aria-hidden',String(!open));
  }
  function setMenu(open) {
    if (!menuBtn || !mobileNav) return;
    if(open) setMega(false);
    applyMenu(open);
  }
  if (menuBtn) menuBtn.addEventListener('click', function () {
    setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
  });
  if (mobileNav) mobileNav.addEventListener('click', function (e) {
    if (e.target.closest('a')) applyMenu(false);
  });

  /* V6: Accessible category disclosure. Click, Tab, Escape, and outside click. */
  var megaToggle=document.getElementById('megaToggle'), megaMenu=document.getElementById('megaMenu');
  var desktopMenu=window.matchMedia('(min-width:1101px)');
  function setMega(open, restoreFocus){
    if(!megaToggle||!megaMenu)return;
    if(open)applyMenu(false);
    megaToggle.setAttribute('aria-expanded',String(open));
    megaMenu.hidden=!open;
    if(restoreFocus)megaToggle.focus();
  }
  if(megaToggle&&megaMenu){
    megaToggle.addEventListener('click',function(){setMega(megaMenu.hidden);});
    megaToggle.addEventListener('keydown',function(e){if(e.key==='ArrowDown'){e.preventDefault();setMega(true);megaMenu.querySelector('a').focus();}});
    megaMenu.addEventListener('click',function(e){if(e.target.closest('a'))setMega(false);});
    document.addEventListener('pointerdown',function(e){if(!megaMenu.hidden&&!e.target.closest('.mega-root'))setMega(false);if(menuBtn.getAttribute('aria-expanded')==='true'&&!e.target.closest('.header'))applyMenu(false);});
    document.addEventListener('focusin',function(e){if(!megaMenu.hidden&&!e.target.closest('.mega-root'))setMega(false);});
    desktopMenu.addEventListener('change',function(){setMega(false);applyMenu(false);});
    window.addEventListener('pageshow',function(){setMega(false);applyMenu(false);});
  }

  /* ============================================================
     SEARCH DIALOG — showModal, inline validation error state,
     success toast instead of navigation dead-end.
     ============================================================ */
  var dialog = document.getElementById('searchDialog');
  var openBtn = document.getElementById('searchOpen');
  var closeBtn = document.getElementById('searchClose');
  var form = document.getElementById('searchForm');
  var input = document.getElementById('q');

  if (dialog && openBtn) openBtn.addEventListener('click', function () {
    setMega(false);applyMenu(false);
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
      setTimeout(function () { input.focus(); }, 30);
    } else {
      dialog.setAttribute('open', '');
    }
  });
  if (dialog && closeBtn) closeBtn.addEventListener('click', function () { dialog.close(); });
  if (dialog) dialog.addEventListener('click', function (e) {
    if (e.target === dialog) dialog.close();
  });
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var q = input.value.trim();
    if (!q) {
      dialog.classList.add('is-error');
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }
    dialog.classList.remove('is-error');
    input.removeAttribute('aria-invalid');
    if (dialog.open) dialog.close();

    window.location.href = 'shop.html?q=' + encodeURIComponent(q);
  });
  if (input) input.addEventListener('input', function () {
    dialog.classList.remove('is-error');
    input.removeAttribute('aria-invalid');
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if(megaMenu&&!megaMenu.hidden){setMega(false,true);return;} if(menuBtn.getAttribute('aria-expanded')==='true'){applyMenu(false);menuBtn.focus();} closeCart(); }
  });

  /* ============================================================
     ECOMMERCE CORE — catalog data, filters, cart drawer,
     WhatsApp checkout. Prices are demo values in ₹.
     ============================================================ */
  var WA_NUMBER = '917200240311'; /* Store number supplied by the requester, India (+91). */

  /* product data mirrors the DOM cards (id -> card lookup) */
  var products = Object.assign({}, window.SK47_PRODUCTS || {});
  document.querySelectorAll('.pcard[data-id]').forEach(function (card) {
    var img = card.querySelector('.pcard__media img');
    products[card.getAttribute('data-id')] = Object.assign({}, products[card.getAttribute('data-id')], {
      id: card.getAttribute('data-id'),
      name: card.getAttribute('data-name'),
      cat: card.getAttribute('data-cat'),
      price: parseInt(card.getAttribute('data-price'), 10),
      old: parseInt(card.getAttribute('data-old'), 10),
      sale: Number(card.getAttribute('data-sale')) > 0,
      img: img ? img.src : '',
      card: card
    });
  });

  function inr(n) {
    return '₹' + Number(n).toLocaleString('en-IN');
  }


  /* V5: browser-local saved styles and recently viewed products. */
  function readIds(key){try{var a=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(a)?Array.from(new Set(a.filter(function(id){return typeof id==='string'&&Object.hasOwn(products,id);} ))):[];}catch(e){return [];}}
  function writeIds(key,ids){try{localStorage.setItem(key,JSON.stringify(ids));}catch(e){}}
  var saved=readIds('sk47wishlist');
  var viewed=readIds('sk47recent');
  var detailPage=document.querySelector('[data-product-detail]');
  var currentId=detailPage?detailPage.dataset.productDetail:null;
  if(currentId&&products[currentId]){viewed=[currentId].concat(viewed.filter(function(id){return id!==currentId;})).slice(0,8);writeIds('sk47recent',viewed);}
  function renderSaved(){
    document.querySelectorAll('[data-save-id]').forEach(function(btn){
      var selected=saved.includes(btn.dataset.saveId);
      btn.setAttribute('aria-pressed',String(selected));
      btn.setAttribute('aria-label',(selected?'Remove ':'Save ')+products[btn.dataset.saveId].name+(selected?' from saved items':''));
      var label=btn.querySelector('[data-save-label]');if(label)label.textContent=selected?'Saved':'Save';
    });
    document.querySelectorAll('[data-saved-count]').forEach(function(el){el.textContent=saved.length;el.hidden=!saved.length;});
  }
  function renderRecent(){
    document.querySelectorAll('[data-recent-section]').forEach(function(section){
      var grid=section.querySelector('[data-recent-grid]');grid.textContent='';
      var ids=viewed.filter(function(id){return id!==currentId;}).slice(0,4);
      section.hidden=!ids.length;
      ids.forEach(function(id){var product=products[id];var a=document.createElement('a');a.href='product-'+id+'.html';a.className='block min-w-0';
        var img=document.createElement('img');img.src=product.img;img.alt=product.name;img.loading='lazy';img.className='aspect-[4/5] w-full object-cover bg-neutral-100';
        var name=document.createElement('strong');name.className='block text-sm mt-2';name.textContent=product.name;
        var price=document.createElement('span');price.className='text-sm text-neutral-600';price.textContent=inr(product.price);
        a.append(img,name,price);grid.appendChild(a);
      });
    });
  }
  document.addEventListener('click',function(e){
    var btn=e.target.closest('[data-save-id]');if(btn){var id=btn.dataset.saveId;if(!products[id])return;
      if(saved.includes(id)){saved=saved.filter(function(x){return x!==id;});toast('Removed from saved items.');}
      else{saved.push(id);toast('Saved to your collection.','shop.html?wishlist=1','View saved');}
      writeIds('sk47wishlist',saved);renderSaved();if(typeof applyFilters==='function')applyFilters();
    }
    if(e.target.closest('[data-clear-recent]')){viewed=[];writeIds('sk47recent',viewed);renderRecent();}
  });
  window.addEventListener('pageshow',function(e){if(e.persisted){saved=readIds('sk47wishlist');viewed=readIds('sk47recent');renderSaved();renderRecent();if(typeof applyFilters==='function')applyFilters();}});
  renderSaved();renderRecent();

  document.querySelectorAll('.pcard[data-id]').forEach(function(card){
    var p=products[card.dataset.id];if(!p||!p.color)return;
    card.dataset.color=p.color;
    var meta=card.querySelector('.pcard__app-meta');if(meta)meta.textContent+=' · '+p.colorName;
  });
  /* V5 catalog: category, price, size, saved styles, search and sorting. */
  var grid=document.getElementById('catalogGrid');
  var applyFilters;
  if(grid){
    var allCards=Array.from(grid.querySelectorAll('.pcard'));
    var chips=document.querySelectorAll('#filterChips .fchip');
    var filterMeta=document.getElementById('filterMeta'),catalogSearch=document.getElementById('catalogSearch'),
    sizeFilter=document.getElementById('sizeFilter'),priceFilter=document.getElementById('priceFilter'),sortFilter=document.getElementById('sortFilter'),
    wishlistFilter=document.getElementById('wishlistFilter'),activeFilters=document.getElementById('activeFilters');
    var params=new URLSearchParams(location.search);
    var counts={all:allCards.length,shirts:0,tees:0,jeans:0,jackets:0,sale:0};
    var sizes=new Set();
    function available(card,size){return Array.from(card.querySelectorAll('.pcard__sizes .size-btn:not(:disabled)')).some(function(b){return b.textContent.trim()===size;});}
    allCards.forEach(function(card){counts[card.dataset.cat]++;if(Number(card.dataset.sale)>0)counts.sale++;card.querySelectorAll('.pcard__sizes .size-btn:not(:disabled)').forEach(function(b){sizes.add(b.textContent.trim());});});
    Array.from(sizes).forEach(function(size){var opt=document.createElement('option');opt.value=size;opt.textContent=size;sizeFilter.appendChild(opt);});
    document.querySelectorAll('[data-count]').forEach(function(el){el.textContent=counts[el.dataset.count]||0;});
    var activeFilter=Object.hasOwn(counts,params.get('category'))?params.get('category'):'all';
    catalogSearch.value=params.get('q')||'';
    if(sizes.has(params.get('size')))sizeFilter.value=params.get('size');
    if(['under1000','1000to1499','1500plus'].includes(params.get('price')))priceFilter.value=params.get('price');
    if(['featured','price-asc','price-desc','discount','name-asc'].includes(params.get('sort')))sortFilter.value=params.get('sort');
    wishlistFilter.checked=params.get('wishlist')==='1';
    /* V8: optional, local-only colour preferences and bidirectional outfit matching. */
    var colourInfo={
      olive:{label:'Olive green',hex:'#646547'},charcoal:{label:'Charcoal',hex:'#3c3d3e'},blue:{label:'Mid blue',hex:'#4f7490'},
      'light-blue':{label:'Light blue',hex:'#a3bdd6'},white:{label:'White',hex:'#f7f7f5'},indigo:{label:'Dark indigo',hex:'#252e43'},beige:{label:'Beige',hex:'#b7a68c'},
      black:{label:'Black',hex:'#1d1d1d'},pink:{label:'Pink',hex:'#d294a8'},red:{label:'Red / burgundy',hex:'#913c48'},brown:{label:'Brown',hex:'#805c45'},
      grey:{label:'Grey',hex:'#8f9399'},green:{label:'Green',hex:'#3d795a'},purple:{label:'Purple',hex:'#84668f'}
    };
    var colourKeys=Array.from(new Set(allCards.map(function(c){return products[c.dataset.id].color;})));
    var colourHost=document.getElementById('colourFilters');
    var colourChecks=new Map();
    var selectedColours=new Set((params.get('color')||'').split(',').filter(function(c){return colourKeys.includes(c);}));
    function swatch(key){var span=document.createElement('span');span.className='inline-block w-4 h-4 rounded-full border border-neutral-400 shrink-0';span.style.backgroundColor=colourInfo[key].hex;span.setAttribute('aria-hidden','true');return span;}
    colourKeys.forEach(function(key){var label=document.createElement('label');label.className='flex items-center gap-2 text-sm cursor-pointer';var input=document.createElement('input');input.type='checkbox';input.className='accent-neutral-900';input.checked=selectedColours.has(key);label.append(input,swatch(key),document.createTextNode(colourInfo[key].label));colourHost.append(label);colourChecks.set(key,input);input.addEventListener('change',function(){if(input.checked)selectedColours.add(key);else selectedColours.delete(key);applyFilters();});});
    var styleToggle=document.getElementById('styleToggle'),stylePanel=document.getElementById('stylePanel'),
        toneSelect=document.getElementById('toneSelect'),depthSelect=document.getElementById('depthSelect'),paletteOnly=document.getElementById('paletteOnly'),
        palettePreview=document.getElementById('palettePreview'),paletteHint=document.getElementById('paletteHint'),
        matchPiece=document.getElementById('matchPiece'),matchColor=document.getElementById('matchColor'),matchProduct=document.getElementById('matchProduct'),
        matchPreview=document.getElementById('matchPreview'),matchHint=document.getElementById('matchHint');
    function styleOpen(open){stylePanel.hidden=!open;styleToggle.setAttribute('aria-expanded',String(open));styleToggle.textContent=open?'Close style assistant −':'Style assistant ＋';}
    styleToggle.addEventListener('click',function(){styleOpen(stylePanel.hidden);});
    document.getElementById('styleResults').addEventListener('click',function(){styleOpen(false);filterMeta.focus({preventScroll:true});filterMeta.scrollIntoView({block:'start',behavior:reduceMotion?'auto':'smooth'});});
    // Scores are simple styling heuristics; no image analysis or identity inference.
    var toneSets={warm:['olive','beige','white','indigo'],cool:['light-blue','blue','indigo','charcoal','white'],neutral:colourKeys};
    function paletteActive(){return toneSelect.value!=='any'||depthSelect.value!=='any';}
    function paletteScore(p){
      var score=0,t=toneSelect.value,depth=depthSelect.value;
      if(t!=='any')score+=(toneSets[t]||[]).includes(p.color)?3:0;
      if(depth!=='any'){
        if(depth==='light')score+=p.colorDepth==='dark'?2:p.colorDepth==='medium'?1:0;
        if(depth==='deep')score+=p.colorDepth==='light'?2:p.colorDepth==='medium'?1:0;
        if(depth==='medium')score+=p.colorDepth!=='medium'?2:1;
      }
      return score;
    }
    function isSuggested(p){if(!paletteActive())return true;var t=toneSelect.value;if(t!=='any'&&!toneSets[t].includes(p.color))return false;return depthSelect.value==='any'||paletteScore(p)>=(t==='any'?1:4);}
    function renderPalette(){
      palettePreview.replaceChildren();
      paletteOnly.disabled=!paletteActive();if(!paletteActive())paletteOnly.checked=false;
      if(!paletteActive()){paletteHint.textContent='Choose preferences to explore colour suggestions.';return;}
      var sorted=allCards.map(function(c){return products[c.dataset.id];}).filter(isSuggested).sort(function(a,b){return paletteScore(b)-paletteScore(a);});
      Array.from(new Set(sorted.map(function(p){return p.color;}))).forEach(function(key){var tag=document.createElement('span');tag.className='inline-flex items-center gap-1.5 border border-neutral-300 bg-white px-2 py-1.5 text-xs';tag.append(swatch(key),document.createTextNode(colourInfo[key].label));palettePreview.append(tag);});
      paletteHint.textContent='Suggested starting points from this catalogue. Featured results prioritise these colours; other styles remain available unless you limit results.';
    }
    var topToBottom={
      olive:['beige','indigo','black','blue','grey'],charcoal:['blue','beige','indigo','grey','white'],blue:['beige','indigo','white','blue','grey'],
      'light-blue':['indigo','grey','beige','blue','black'],white:['black','indigo','beige','blue','olive','grey'],indigo:['beige','blue','white','grey','indigo'],
      beige:['indigo','black','olive','blue','grey'],black:['grey','blue','beige','indigo','white'],pink:['indigo','grey','beige','blue','white'],
      red:['charcoal','indigo','beige','blue','black'],brown:['beige','indigo','olive','blue','grey'],grey:['indigo','black','blue','beige','white'],
      green:['beige','indigo','black','blue','grey'],purple:['grey','indigo','beige','blue','black']};
    var bottomToTop={
      blue:['white','beige','charcoal','light-blue','pink','olive'],indigo:['light-blue','white','beige','charcoal','pink','red'],
      black:['white','light-blue','beige','charcoal','red','olive'],grey:['charcoal','white','light-blue','beige','purple','pink'],
      beige:['charcoal','light-blue','white','beige','olive','brown'],olive:['white','beige','charcoal','light-blue','brown'],white:['charcoal','light-blue','beige','white','purple','indigo']};
    function matchingColours(){return matchPiece.value==='top'?(topToBottom[matchColor.value]||['indigo','blue']):(bottomToTop[matchColor.value]||['white','charcoal','light-blue','beige']);}
    Object.keys(colourInfo).forEach(function(key){var o=document.createElement('option');o.value=key;o.textContent=colourInfo[key].label;matchColor.append(o);});
    Object.keys(products).forEach(function(key){var p=products[key],o=document.createElement('option');o.value=key;o.textContent=p.name+' · '+p.colorName;matchProduct.append(o);});
    function matchActive(){return !!(matchPiece.value&&matchColor.value);}
    function rankMatch(p){
      if(!matchActive())return 0;
      var list=matchingColours();
      var side=matchPiece.value==='top'?p.piece==='bottom':(p.cat==='shirts'||p.cat==='tees');
      var rank=list.indexOf(p.color);return side&&rank>=0?list.length-rank:-1;
    }
    function renderMatch(){
      matchColor.disabled=!matchPiece.value;matchPreview.replaceChildren();matchPreview.hidden=!matchActive();document.getElementById('outfitPalette').replaceChildren();
      if(!matchActive()){matchHint.textContent='Choose a piece and colour to see coordinating items.';return;}
      var chosen=products[matchProduct.value];
      if(chosen){var img=document.createElement('img');img.src=chosen.img;img.alt=chosen.name;img.className='w-14 h-14 object-contain bg-neutral-200';matchPreview.append(img);}
      var text=document.createElement('span');text.className='inline-flex items-center gap-2 text-sm font-semibold';text.append(swatch(matchColor.value),document.createTextNode(chosen?chosen.name:colourInfo[matchColor.value].label+' '+(matchPiece.value==='top'?'top':'pants')));matchPreview.append(text);
      var pal=document.getElementById('outfitPalette');var label=document.createElement('span');label.className='w-full text-xs text-neutral-600';label.textContent='Coordinating colour ideas (not all stocked):';pal.append(label);matchingColours().slice(0,5).forEach(function(key){var tag=document.createElement('span');tag.className='inline-flex items-center gap-1.5 border border-neutral-300 bg-white px-2 py-1 text-xs';tag.append(swatch(key),document.createTextNode(colourInfo[key].label));pal.append(tag);});
      matchHint.textContent=matchPiece.value==='top'?'Showing coordinating jeans from the current collection.':'Showing coordinating shirts and T-shirts from the current collection.';
    }
    function resetMatch(){matchProduct.value='';matchPiece.value='';matchColor.value='';renderMatch();}
    function selectMatch(key){var p=products[key];if(!p)return;matchProduct.value=key;matchPiece.value=p.piece;matchColor.value=p.color;renderMatch();}
    function startMatch(){if(matchActive()){activeFilter='all';sizeFilter.value='all';}renderMatch();applyFilters();}
    matchProduct.addEventListener('change',function(){if(matchProduct.value)selectMatch(matchProduct.value);else resetMatch();startMatch();});
    matchPiece.addEventListener('change',function(){matchProduct.value='';if(!matchPiece.value)matchColor.value='';startMatch();});
    matchColor.addEventListener('change',function(){matchProduct.value='';startMatch();});
    document.getElementById('clearMatch').addEventListener('click',function(){resetMatch();applyFilters();});
    document.getElementById('clearPalette').addEventListener('click',function(){toneSelect.value='any';depthSelect.value='any';paletteOnly.checked=false;renderPalette();applyFilters();});
    [toneSelect,depthSelect].forEach(function(el){el.addEventListener('change',function(){renderPalette();applyFilters();});});
    paletteOnly.addEventListener('change',applyPaletteFilter);
    function applyPaletteFilter(){applyFilters();}
    if(Object.hasOwn(products,params.get('match'))){selectMatch(params.get('match'));styleOpen(true);activeFilter='all';sizeFilter.value='all';}
    else if(['top','bottom'].includes(params.get('piece'))&&Object.hasOwn(colourInfo,params.get('matchColor'))){matchPiece.value=params.get('piece');matchColor.value=params.get('matchColor');renderMatch();styleOpen(true);activeFilter='all';sizeFilter.value='all';}
    renderPalette();renderMatch();
    function matchesPrice(price){return priceFilter.value==='all'||(priceFilter.value==='under1000'&&price<1000)||(priceFilter.value==='1000to1499'&&price>=1000&&price<1500)||(priceFilter.value==='1500plus'&&price>=1500);}
    function pill(label,clear){var b=document.createElement('button');b.type='button';b.className='border border-neutral-300 px-2 py-1 text-xs';b.textContent=label+' ×';b.setAttribute('aria-label','Remove filter '+label);b.addEventListener('click',function(){clear();applyFilters();});activeFilters.appendChild(b);}
    applyFilters=function(){
      var needle=catalogSearch.value.trim().toLowerCase(),shown=0;
      chips.forEach(function(chip){chip.setAttribute('aria-pressed',String(chip.dataset.filter===activeFilter));});
      var ordered=allCards.slice();
      if(sortFilter.value==='featured'&&(matchActive()||paletteActive()))ordered.sort(function(a,b){var pa=products[a.dataset.id],pb=products[b.dataset.id];return (rankMatch(pb)-rankMatch(pa))*10+paletteScore(pb)-paletteScore(pa);});
      if(sortFilter.value==='price-asc')ordered.sort(function(a,b){return +a.dataset.price-+b.dataset.price;});
      if(sortFilter.value==='price-desc')ordered.sort(function(a,b){return +b.dataset.price-+a.dataset.price;});
      if(sortFilter.value==='discount')ordered.sort(function(a,b){return +b.dataset.sale-+a.dataset.sale;});
      if(sortFilter.value==='name-asc')ordered.sort(function(a,b){return a.dataset.name.localeCompare(b.dataset.name);});
      ordered.forEach(function(card){var matchCategory=activeFilter==='all'||activeFilter===card.dataset.cat||(activeFilter==='sale'&&+card.dataset.sale>0);
        var p=products[card.dataset.id];var searchable=(card.dataset.name+' '+card.dataset.cat+' '+p.colorName+' '+(card.dataset.cat==='tees'?'t-shirts t shirt':'')+(card.dataset.cat==='jeans'?' pants trousers':'')).toLowerCase();
        var match=matchCategory&&searchable.includes(needle)&&(sizeFilter.value==='all'||available(card,sizeFilter.value))&&matchesPrice(+card.dataset.price)&&(!wishlistFilter.checked||saved.includes(card.dataset.id))&&(!selectedColours.size||selectedColours.has(p.color))&&(!paletteOnly.checked||isSuggested(p))&&(!matchActive()||rankMatch(p)>=0);
        card.classList.toggle('is-filtered-out',!match);if(match)shown++;grid.appendChild(card);});
      document.getElementById('shopHeading').textContent=wishlistFilter.checked?'Saved styles':matchActive()?(matchPiece.value==='top'?'Matching jeans':'Matching shirts & tees'):'Shop menswear';
      filterMeta.textContent=shown+' '+(shown===1?'product':'products')+(needle?' for “'+catalogSearch.value.trim()+'”':'');
      document.getElementById('shopEmpty').hidden=shown!==0;
      var pair=document.getElementById('outfitPair');pair.replaceChildren();
      var candidate=matchActive()&&ordered.find(function(c){return !c.classList.contains('is-filtered-out');});pair.hidden=!candidate;
      if(candidate){var p=products[candidate.dataset.id];var a=document.createElement('a');a.href='product-'+p.id+'.html';a.className='flex items-center gap-3 border border-neutral-300 bg-white p-2';var img=document.createElement('img');img.src=p.img;img.alt=p.name;img.className='w-14 h-14 object-contain bg-neutral-100';var copy=document.createElement('span');copy.className='min-w-0 flex-1 text-sm font-semibold';var small=document.createElement('span');small.className='block text-xs text-neutral-600 font-normal';small.textContent='Pair with';copy.append(small,document.createTextNode(p.name+' · '+p.colorName));a.append(img,copy);pair.append(a);}
      document.getElementById('styleResults').textContent='View '+shown+' '+(shown===1?'style':'styles');
      activeFilters.textContent='';var n=0;
      if(activeFilter!=='all'){n++;pill(activeFilter,function(){activeFilter='all';});}
      if(sizeFilter.value!=='all'){n++;pill('Size '+sizeFilter.value,function(){sizeFilter.value='all';});}
      if(priceFilter.value!=='all'){n++;pill(priceFilter.options[priceFilter.selectedIndex].text,function(){priceFilter.value='all';});}
      if(wishlistFilter.checked){n++;pill('Saved only',function(){wishlistFilter.checked=false;});}
      if(needle){n++;pill('Search: '+catalogSearch.value.trim(),function(){catalogSearch.value='';});}
      selectedColours.forEach(function(key){n++;pill(colourInfo[key].label,function(){selectedColours.delete(key);colourChecks.get(key).checked=false;});});
      if(paletteActive()){n++;pill(paletteOnly.checked?'Suggested colours only':'Colour preferences',function(){toneSelect.value='any';depthSelect.value='any';paletteOnly.checked=false;renderPalette();});}
      if(matchActive()){n++;pill('Match '+(matchProduct.value?products[matchProduct.value].name:colourInfo[matchColor.value].label+' '+(matchPiece.value==='top'?'top':'pants')),resetMatch);}
      document.getElementById('filterBadge').textContent=n?'('+n+')':'';
      var next=new URLSearchParams();
      if(activeFilter!=='all')next.set('category',activeFilter);if(needle)next.set('q',catalogSearch.value.trim());
      if(sizeFilter.value!=='all')next.set('size',sizeFilter.value);if(priceFilter.value!=='all')next.set('price',priceFilter.value);if(sortFilter.value!=='featured')next.set('sort',sortFilter.value);if(wishlistFilter.checked)next.set('wishlist','1');
      if(selectedColours.size)next.set('color',Array.from(selectedColours).join(','));
      if(matchActive()){if(matchProduct.value)next.set('match',matchProduct.value);else{next.set('piece',matchPiece.value);next.set('matchColor',matchColor.value);}}
      try{history.replaceState(null,'',location.pathname+(next.toString()?'?'+next.toString():''));}catch(e){}
    };
    function clearFilters(){activeFilter='all';catalogSearch.value='';sizeFilter.value='all';priceFilter.value='all';sortFilter.value='featured';wishlistFilter.checked=false;selectedColours.clear();colourChecks.forEach(function(el){el.checked=false;});toneSelect.value='any';depthSelect.value='any';paletteOnly.checked=false;renderPalette();resetMatch();applyFilters();}
    chips.forEach(function(chip){chip.addEventListener('click',function(){activeFilter=chip.dataset.filter;applyFilters();});});
    catalogSearch.addEventListener('input',applyFilters);[sizeFilter,priceFilter,sortFilter,wishlistFilter].forEach(function(el){el.addEventListener('change',applyFilters);});
    document.getElementById('clearFilters').addEventListener('click',clearFilters);document.getElementById('emptyReset').addEventListener('click',clearFilters);
    var filterToggle=document.getElementById('filterToggle'),panel=document.getElementById('catalogFilters');
    function setPanel(open){panel.classList.toggle('is-open',open);filterToggle.setAttribute('aria-expanded',String(open));}
    filterToggle.addEventListener('click',function(){setPanel(filterToggle.getAttribute('aria-expanded')!=='true');});
    document.getElementById('filterDone').addEventListener('click',function(){setPanel(false);filterToggle.focus();});
    applyFilters();
  }

  /* ---------- Size pickers (per card, radio behaviour) ---------- */
  document.querySelectorAll('.pcard__sizes').forEach(function (group) {
    group.addEventListener('click', function (e) {
      var btn = e.target.closest('.size-btn');
      if (!btn || btn.disabled) return;
      group.querySelectorAll('.size-btn').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === btn));
      });
    });
  });

  /* ---------- Cart state (localStorage persists between visits) ---------- */
  var cart = [];
  try {
    cart = JSON.parse(localStorage.getItem('sk47cart') || '[]');
    if (!Array.isArray(cart)) cart = [];
    cart = cart.filter(function(it){return it && Object.hasOwn(products,it.id) && typeof it.size==='string' && /^[A-Z0-9]{1,4}$/.test(it.size) && Number.isInteger(it.qty) && it.qty>0;});
  } catch (err) { cart = []; }

  function saveCart() {
    try { localStorage.setItem('sk47cart', JSON.stringify(cart)); } catch (err) {}
  }
  function cartQty() {
    return cart.reduce(function (n, it) { return n + it.qty; }, 0);
  }

  var cartDrawer = document.getElementById('cartDrawer');
  var cartScrim = document.getElementById('cartScrim');
  var cartItemsEl = document.getElementById('cartItems');
  var cartEmptyEl = document.getElementById('cartEmpty');
  var cartFootEl = document.getElementById('cartFoot');

  function renderCart() {
    var qty = cartQty();
    var prevQty = renderCart._last || 0;
    renderCart._last = qty;
    var badge = document.getElementById('cartBadge');
    if (badge) {
      badge.textContent = qty;
      badge.classList.toggle('is-on', qty > 0);
    }
    /* tabbar badge mirrors the header badge (mobile) */
    var tabBadge = document.getElementById('tabBadge');
    if (tabBadge) {
      tabBadge.textContent = qty;
      tabBadge.classList.toggle('is-on', qty > 0);
      if (qty > prevQty && !reduceMotion) {
        tabBadge.classList.remove('is-pop');
        void tabBadge.offsetWidth;           /* restart the pop animation */
        tabBadge.classList.add('is-pop');
      }
    }
    var countEl = document.getElementById('cartCount');
    if (countEl) countEl.textContent = qty + (qty === 1 ? ' item' : ' items');

    /* line items */
    cartItemsEl.querySelectorAll('.citem').forEach(function (el) { el.remove(); });
    var mrp = 0, save = 0, subtotal = 0;
    cart.forEach(function (item) {
      var p = products[item.id];
      if (!p) return;
      mrp += p.old * item.qty;
      subtotal += p.price * item.qty;
      var el = document.createElement('div');
      el.className = 'citem grid [grid-template-columns:64px_1fr] [gap:var(--s3)] [padding-bottom:var(--s4)] [border-bottom:1px_solid_var(--line)]';
      el.innerHTML =
        '<div class="citem__img w-16 [aspect-ratio:4/5] [border:1px_solid_var(--line)] overflow-hidden [background:var(--background)]"><img src="' + p.img + '" alt=""></div>' +
        '<div>' +
          '<p class="citem__name [font-size:.875rem] font-semibold [margin:0_0_2px]">' + p.name + '</p>' +
          '<p class="citem__variant [font-size:.75rem] [color:var(--muted-text)]">Size ' + item.size + '</p>' +
          '<div class="citem__row flex items-center justify-between [gap:var(--s2)] [margin-top:var(--s2)]">' +
            '<span class="qty inline-flex items-center [border:1px_solid_var(--line)]">' +
              '<button type="button" data-cq="-1" aria-label="Decrease quantity">−</button>' +
              '<span>' + item.qty + '</span>' +
              '<button type="button" data-cq="1" aria-label="Increase quantity">+</button>' +
            '</span>' +
            '<span class="citem__price [font-size:.875rem] font-bold">' + inr(p.price * item.qty) + '</span>' +
          '</div>' +
          '<button class="citem__remove [font-size:.6875rem] font-semibold [letter-spacing:.08em] uppercase [color:var(--muted-text)] [padding:8px_0] mt-[2px] min-h-9" type="button">Remove</button>' +
        '</div>';
      el.querySelector('[data-cq="-1"]').addEventListener('click', function () { setQty(item.id, item.size, item.qty - 1); });
      el.querySelector('[data-cq="1"]').addEventListener('click', function () { setQty(item.id, item.size, item.qty + 1); });
      el.querySelector('.citem__remove').addEventListener('click', function () { setQty(item.id, item.size, 0); });
      cartItemsEl.appendChild(el);
    });

    var empty = cart.length === 0;
    cartEmptyEl.hidden = !empty;
    cartFootEl.hidden = empty;

    if (!empty) {
      save = mrp - subtotal;
      var ship = subtotal >= 999 ? 0 : 60;
      var total = subtotal + ship;
      document.getElementById('cartMrp').textContent = inr(mrp);
      document.getElementById('cartSave').textContent = '−' + inr(save);
      document.getElementById('cartShip').textContent = ship === 0 ? 'Free' : inr(ship);
      document.getElementById('cartTotal').textContent = inr(total);
    }
  }

  function setQty(id, size, qty) {
    var line = cart.filter(function (it) { return it.id === id && it.size === size; })[0];
    if (!line) return;
    if (qty <= 0) cart.splice(cart.indexOf(line), 1);
    else line.qty = qty;
    saveCart();
    renderCart();
  }

  /* ---------- Add to cart ---------- */
  document.querySelectorAll('.pcard__atc').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var card = btn.closest('.pcard');
      var id = card.getAttribute('data-id');
      var sizeBtn = card.querySelector('.size-btn[aria-pressed="true"]');
      var size = sizeBtn ? sizeBtn.textContent.trim() : 'M';
      var line = cart.filter(function (it) { return it.id === id && it.size === size; })[0];
      if (line) line.qty++;
      else cart.push({ id: id, size: size, qty: 1 });
      saveCart();
      renderCart();

      /* button feedback: brief "Added ✓" state */
      var original = btn.innerHTML;
      btn.classList.add('pcard__atc--added');
      btn.innerHTML = 'Added ✓';
      setTimeout(function () {
        btn.classList.remove('pcard__atc--added');
        btn.innerHTML = original;
      }, 1200);
    });
  });


  /* V3 banner carousel — manual navigation, no autoplay. */
  var stage=document.getElementById('heroStage');
  if(stage){
    var slides=Array.from(stage.querySelectorAll('.hero-slide'));
    var dots=Array.from(document.querySelectorAll('.hero-dot'));
    var current=0;
    function showBanner(index){
      current=(index+slides.length)%slides.length;
      slides.forEach(function(slide,i){slide.hidden=i!==current;});
      dots.forEach(function(dot,i){dot.setAttribute('aria-current',String(i===current));});
      document.getElementById('heroStatus').textContent=(current+1)+' of '+slides.length;
    }
    document.getElementById('heroPrev').addEventListener('click',function(){showBanner(current-1);});
    document.getElementById('heroNext').addEventListener('click',function(){showBanner(current+1);});
    dots.forEach(function(dot){dot.addEventListener('click',function(){showBanner(Number(dot.dataset.slide));});});
    stage.addEventListener('keydown',function(e){if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&!e.target.closest('.hero-controls')){e.preventDefault();showBanner(current+(e.key==='ArrowRight'?1:-1));slides[current].querySelector('a').focus();}});
    var startX=0,startY=0,swiped=false;
    stage.addEventListener('touchstart',function(e){if(e.target.closest('.hero-controls'))return;startX=e.changedTouches[0].clientX;startY=e.changedTouches[0].clientY;swiped=false;},{passive:true});
    stage.addEventListener('touchend',function(e){if(e.target.closest('.hero-controls'))return;var x=e.changedTouches[0].clientX-startX,y=e.changedTouches[0].clientY-startY;if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)*1.4){swiped=true;showBanner(current+(x<0?1:-1));}},{passive:true});
    stage.addEventListener('click',function(e){if(swiped){if(e.target.closest('.hero-image-link'))e.preventDefault();swiped=false;}},true);
  }

  /* V3 product detail: required size, quantity and shared cart. */
  var detail=document.querySelector('[data-product-detail]');
  if(detail){
    var product=products[detail.dataset.productDetail];
    var selected='';
    var sizeButtons=detail.querySelectorAll('#detailSizes button');
    var qtyInput=document.getElementById('detailQty');
    var detailError=document.getElementById('detailError');
    function quantity(){return Math.max(1,Math.min(99,Math.floor(Number(qtyInput.value)||1)));}
    function updateQuantity(){document.getElementById('detailTotal').textContent=inr(product.price*quantity());}
    function setQuantity(value){qtyInput.value=Math.max(1,Math.min(99,value));updateQuantity();}
    sizeButtons.forEach(function(button){button.addEventListener('click',function(){
      selected=button.textContent.trim();document.getElementById('selectedSizeLabel').textContent='· '+selected;sizeButtons.forEach(function(other){other.setAttribute('aria-pressed',String(other===button));});detailError.hidden=true;
    });});
    document.getElementById('detailMinus').addEventListener('click',function(){setQuantity(quantity()-1);});
    document.getElementById('detailPlus').addEventListener('click',function(){setQuantity(quantity()+1);});
    qtyInput.addEventListener('input',updateQuantity);
    qtyInput.addEventListener('change',function(){setQuantity(quantity());});
    document.getElementById('detailForm').addEventListener('submit',function(e){
      e.preventDefault();
      if(!selected||!product.sizes.some(function(s){return s.available&&s.label===selected;})){
        detailError.hidden=false;var first=detail.querySelector('#detailSizes button:not(:disabled)');if(first)first.focus();return;
      }
      var count=quantity();setQuantity(count);
      var line=cart.find(function(it){return it.id===product.id&&it.size===selected;});
      if(line)line.qty=Math.min(99,line.qty+count);else cart.push({id:product.id,size:selected,qty:count});
      saveCart();renderCart();
      if(e.submitter&&e.submitter.dataset.buyNow){openCart();}else{toast(product.name+' added to cart.');}
    });
    [['zoomOpen','productZoom'],['sizeGuideOpen','sizeGuide']].forEach(function(pair){
      var btn=document.getElementById(pair[0]),dlg=document.getElementById(pair[1]);
      btn.addEventListener('click',function(){dlg.showModal();});
      dlg.querySelector('[data-close-dialog]').addEventListener('click',function(){dlg.close();});
      dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close();});
    });
  }

  /* ---------- Drawer open/close ---------- */
  var lastFocus = null;
  function openCart() {
    lastFocus = document.activeElement;
    setMega(false);applyMenu(false);
    cartDrawer.inert=false;
    cartDrawer.classList.add('is-open');
    cartScrim.classList.add('is-open');
    cartDrawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('cart-open');
    renderCart();
    var close = document.getElementById('cartClose');
    if (close) close.focus();
  }
  function closeCart() {
    if (!cartDrawer.classList.contains('is-open')) return;
    cartDrawer.classList.remove('is-open');
    cartScrim.classList.remove('is-open');
    cartDrawer.setAttribute('aria-hidden', 'true');
    cartDrawer.inert=true;
    document.body.classList.remove('cart-open');
    var back = lastFocus && lastFocus.focus && lastFocus !== document.body ? lastFocus : cartOpenBtn;
    if (back) back.focus();
  }
  var cartOpenBtn = document.getElementById('cartOpen');
  if (cartOpenBtn) cartOpenBtn.addEventListener('click', openCart);
  var cartCloseBtn = document.getElementById('cartClose');
  if (cartCloseBtn) cartCloseBtn.addEventListener('click', closeCart);
  if (cartScrim) cartScrim.addEventListener('click', closeCart);
  var cartBrowse = document.getElementById('cartBrowse');
  if (cartBrowse) cartBrowse.addEventListener('click', function () {
    closeCart();
    window.location.href = 'shop.html';
  });
  var cartKeep = document.getElementById('cartKeep');
  if (cartKeep) cartKeep.addEventListener('click', closeCart);

  /* ---------- WhatsApp checkout ---------- */
  var checkoutBtn = document.getElementById('cartCheckout');
  if (checkoutBtn) checkoutBtn.addEventListener('click', function () {
    if (cart.length === 0) return;
    var lines = [];
    var subtotal = 0;
    cart.forEach(function (item, i) {
      var p = products[item.id];
      if (!p) return;
      subtotal += p.price * item.qty;
      lines.push((i + 1) + '. ' + p.name + ' — size ' + item.size + ' × ' + item.qty + ' — ' + inr(p.price * item.qty));
    });
    var ship = subtotal >= 999 ? 0 : 60;
    lines.push('');
    lines.push('Subtotal: ' + inr(subtotal));
    lines.push('Delivery: ' + (ship === 0 ? 'Free' : inr(ship)));
    lines.push('Estimated total (subject to confirmation): ' + inr(subtotal + ship));
    var msg = 'Hi SK 47! I would like to enquire about these styles from your website:\n\n' +
              lines.join('\n') +
              '\n\nPlease confirm actual product appearance, stock, current price, delivery fees, payment and exchange terms. Thank you!';
    window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    toast('WhatsApp enquiry prepared — send the message to confirm your order with the store.');
  });

  /* ============================================================
     MOBILE APP LAYER — size bottom sheet, tab bar, chip sync,
     app-row price sync. Desktop behaviour is untouched.
     ============================================================ */
  var sheet = document.getElementById('sizeSheet');
  var sheetScrim = document.getElementById('sheetScrim');
  var sheetSizesEl = document.getElementById('sheetSizes');
  var sheetAtcBtn = document.getElementById('sheetAtc');
  var sheetProduct = null;      /* product being sized in the sheet */
  var sheetSize = null;

  function openSheet(productId) {
    var p = products[productId];
    if (!p || !sheet) return;
    sheetProduct = p;
    sheetSize = null;
    var img = document.getElementById('sheetImg');
    if (img) { img.src = p.img; img.alt = p.name; }
    var title = document.getElementById('sheetTitle');
    if (title) title.textContent = p.name;
    var priceEl = document.getElementById('sheetPrice');
    if (priceEl) priceEl.textContent = inr(p.price);
    var oldEl = document.getElementById('sheetOld');
    if (oldEl) oldEl.textContent = p.old > p.price ? inr(p.old) : '';

    /* clone this card's sizes (state + out-of-stock) into the sheet grid */
    sheetSizesEl.innerHTML = '';
    var srcBtns = p.card.querySelectorAll('.pcard__sizes .size-btn');
    srcBtns.forEach(function (b) {
      var clone = b.cloneNode(true);
      clone.setAttribute('aria-pressed', 'false');
      if (b.classList.contains('is-out')) clone.disabled = true;
      clone.addEventListener('click', function () {
        sheetSizesEl.querySelectorAll('.size-btn').forEach(function (x) {
          x.setAttribute('aria-pressed', String(x === clone));
        });
        sheetSize = clone.textContent.trim();
        sheetAtcBtn.setAttribute('aria-disabled', 'false');
        var note = document.getElementById('sheetSizesNote');
        if (note) note.textContent = 'Size ' + sheetSize + ' selected';
      });
      sheetSizesEl.appendChild(clone);
    });

    sheetAtcBtn.setAttribute('aria-disabled', 'true');
    var note = document.getElementById('sheetSizesNote');
    if (note) note.textContent = 'Tap a size to continue';

    sheet.inert=false;
    sheet.classList.add('is-open');
    sheetScrim.classList.add('is-open');
    sheet.setAttribute('aria-hidden', 'false');
    document.body.classList.add('sheet-open');
    /* move focus into the sheet for keyboard/screen-reader users */
    if (sheetSizesEl.querySelector('.size-btn')) sheetSizesEl.querySelector('.size-btn').focus();
  }
  function closeSheet() {
    if (!sheet || !sheet.classList.contains('is-open')) return;
    sheet.classList.remove('is-open');
    sheetScrim.classList.remove('is-open');
    sheet.setAttribute('aria-hidden', 'true');
    sheet.inert=true;
    document.body.classList.remove('sheet-open');
  }
  if (sheetScrim) sheetScrim.addEventListener('click', closeSheet);
  if (sheetAtcBtn) sheetAtcBtn.addEventListener('click', function () {
    if (!sheetProduct || !sheetSize) return;
    var line = cart.filter(function (it) { return it.id === sheetProduct.id && it.size === sheetSize; })[0];
    if (line) line.qty++;
    else cart.push({ id: sheetProduct.id, size: sheetSize, qty: 1 });
    saveCart();
    renderCart();
    var name = sheetProduct.name;
    closeSheet();
    /* mobile pattern: confirmation toast with a direct View Cart action */
    toast(name + ' · size ' + sheetSize + ' added', null, null);
    var region = document.querySelector('.toast-region');
    var last = region ? region.lastElementChild : null;
    if (last) {
      var a = document.createElement('button');
      a.type = 'button';
      a.className = 'toast__act [flex:none] min-h-8 [padding:0_12px] ml-[6px] [font-size:.75rem] font-bold [letter-spacing:.08em] uppercase [background:#fff] [color:#171717]';
      a.textContent = 'View Cart';
      a.addEventListener('click', function () { openCart(); last.remove(); });
      last.appendChild(a);
    }
  });

  /* mobile ADD pills open the size sheet */
  document.querySelectorAll('.pcard__app-atc').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var card = btn.closest('.pcard');
      if (card) openSheet(card.getAttribute('data-id'));
    });
  });

  /* Escape closes the sheet too (extend the existing Escape handler scope) */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeSheet();
  });

  /* ---------- Tab bar ---------- */
  var tabSearch = document.getElementById('tabSearch');
  if (tabSearch) tabSearch.addEventListener('click', function () {
    var so = document.getElementById('searchOpen');
    if (so) so.click();
  });
  var tabCart = document.getElementById('tabCart');
  if (tabCart) tabCart.addEventListener('click', openCart);
  /* ---------- App-row price sync (mobile blocks reuse card data) ---------- */
  function syncAppRows() {
    document.querySelectorAll('.pcard[data-id]').forEach(function (card) {
      var price = card.querySelector('.pcard__price-row .price');
      var old = card.querySelector('.pcard__price-row .price--old');
      var appPrice = card.querySelector('.pcard__app .price');
      var appOld = card.querySelector('.pcard__app .price--old');
      if (price && appPrice) appPrice.textContent = price.textContent;
      if (old && appOld) appOld.textContent = old.textContent;
    });
  }
  syncAppRows();

  renderCart();
  window.addEventListener('pageshow',function(e){if(e.persisted){try{var saved=JSON.parse(localStorage.getItem('sk47cart')||'[]');cart=Array.isArray(saved)?saved.filter(function(it){return it&&Object.hasOwn(products,it.id)&&typeof it.size==='string'&&/^[A-Z0-9]{1,4}$/.test(it.size)&&Number.isInteger(it.qty)&&it.qty>0;}):[];renderCart();}catch(err){}}});


  /* ============================================================
     CATEGORY GRID — static (auto-pan carousel removed). Hover states
     are pure CSS. No JS needed here.
     ============================================================ */

  /* ============================================================
     FAQ — smooth disclosure via grid-rows CSS; aria-expanded sync.
     ============================================================ */
  document.querySelectorAll('.faq__q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      btn.closest('.faq__item').classList.toggle('is-open', open);
    });
  });

  /* ============================================================
     IMAGE SKELETONS — loading state via shimmer, not spinners.
     When an <img> inside a .skel frame finishes loading (or was
     already cached/complete), add .is-loaded to cross-fade it in
     and stop the shimmer.
     ============================================================ */
  document.querySelectorAll('.skel > img, .skel div > img, .skel a > img').forEach(function (img) {
    var frame = img.closest('.skel');
    if (!frame) return;
    function loaded() { frame.classList.add('is-loaded'); }
    if (img.complete && img.naturalWidth > 0) loaded();
    else {img.addEventListener('load', loaded, { once:true }); if(img.complete) frame.classList.add('is-error'); else img.addEventListener('error',function(){frame.classList.add('is-error');},{once:true});}
  });

  /* ============================================================
     GSAP CHOREOGRAPHY (entrance animations only)
     - Hero intro: sequenced timeline (eyebrow → lines → sub → CTAs).
     - Card grids: ScrollTrigger.batch staggered fade-up.
     - Campaign: clip-path wipe + slow media parallax.
     - About: media reveal, then staggered copy.
     - Location: map/card counter-slide.
     All tweens use opacity/transform/clip-path only. Fully skipped
     under prefers-reduced-motion.
     ============================================================ */
  (function initGSAP() {
    if (reduceMotion || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    if (typeof ScrollTrigger !== 'undefined') gsap.registerPlugin(ScrollTrigger);

    /* Hero intro: triptych panels wipe in, staggered left → right.
       (Hero is image-only now — no text timeline.) */
    var heroPanels = document.querySelectorAll('[data-hero-panel]');
    if (heroPanels.length) {
      gsap.from(heroPanels, {
        clipPath: 'inset(0 0 100% 0)',   /* each panel reveals bottom-up */
        duration: 1, ease: 'power3.out', stagger: .12
      });
    }

    /* Section heads: fade-up as each section enters */
    gsap.utils.toArray('[data-reveal-group="head"]').forEach(function (head) {
      gsap.from(head, {
        scrollTrigger: { trigger: head, start: 'top 88%' },
        y: 26, opacity: 0, duration: .7, ease: 'power2.out',
        immediateRender: false   /* don't paint offset state before scroll-in */
      });
    });

    /* Product grids: batched stagger reveal */
    gsap.utils.toArray('[data-reveal-group="cards"]').forEach(function (grid) {
      ScrollTrigger.batch(grid.querySelectorAll('.pcard'), {
        start: 'top 92%',
        onEnter: function (batch) {
          gsap.from(batch, {
            y: 34, opacity: 0, duration: .65, ease: 'power2.out', stagger: .09
          });
        }
      });
    });

    /* FAQ items: staggered reveal */
    var faqItems = document.querySelectorAll('.faq__item');
    if (faqItems.length) {
      gsap.from(faqItems, {
        scrollTrigger: { trigger: '.faq', start: 'top 88%' },
        y: 24, opacity: 0, duration: .6, ease: 'power2.out', stagger: .08,
        immediateRender: false
      });
    }

    /* Campaign: clip wipe + parallax media */
    var campaignMedia = document.querySelector('[data-campaign="media"]');
    if (campaignMedia) {
      gsap.fromTo(campaignMedia,
        { clipPath: 'inset(0 100% 0 0)' },
        {
          clipPath: 'inset(0 0% 0 0)', duration: 1.1, ease: 'power3.out',
          scrollTrigger: { trigger: '.campaign', start: 'top 78%' },
          immediateRender: false
        });
      gsap.fromTo(campaignMedia.querySelector('img'),
        { yPercent: -6 }, {
          yPercent: 6, ease: 'none',
          scrollTrigger: { trigger: '.campaign', start: 'top bottom', end: 'bottom top', scrub: true },
          immediateRender: false
        });
      gsap.from('.campaign__inner > *', {
        scrollTrigger: { trigger: '.campaign', start: 'top 72%' },
        y: 30, opacity: 0, duration: .7, ease: 'power2.out', stagger: .1,
        immediateRender: false
      });
    }

    /* About: media clip + copy stagger */
    if (document.querySelector('[data-about="media"]')) {
      gsap.fromTo('[data-about="media"]',
        { clipPath: 'inset(0 0 100% 0)' },
        {
          clipPath: 'inset(0 0 0% 0)', duration: 1, ease: 'power3.out',
          scrollTrigger: { trigger: '.about', start: 'top 80%' },
          immediateRender: false
        });
      gsap.from('[data-about="el"]', {
        scrollTrigger: { trigger: '.about__copy', start: 'top 82%' },
        y: 22, opacity: 0, duration: .6, ease: 'power2.out', stagger: .1,
        immediateRender: false
      });
    }

    /* Location: map from left, card from right */
    if (document.querySelector('[data-loc="map"]')) {
      gsap.from('[data-loc="map"]', {
        scrollTrigger: { trigger: '.loc', start: 'top 85%' },
        x: -36, opacity: 0, duration: .8, ease: 'power2.out',
        immediateRender: false
      });
      gsap.from('[data-loc="card"]', {
        scrollTrigger: { trigger: '.loc', start: 'top 85%' },
        x: 36, opacity: 0, duration: .8, ease: 'power2.out', delay: .12,
        immediateRender: false
      });
    }
  })();
})();