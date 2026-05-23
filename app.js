/* ===== goo — app logic (100% client-side, works offline) ===== */
(function () {
  'use strict';
  var os = document.getElementById('os');
  var STORE = 'goo.v1';

  function $(id){ return document.getElementById(id); }
  function load() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(STORE, JSON.stringify(s)); } catch (e) {} }
  var state = load();

  function setFont(f, silent) {
    os.style.setProperty('--display', "'" + f + "'");
    var sel = $('fontsel'); if (sel) sel.value = f;
    if (!silent) { state.font = f; save(state); }
  }
  function setAccent(c, silent) {
    os.style.setProperty('--accent', c);
    var dots = document.querySelectorAll('.dot');
    for (var i=0;i<dots.length;i++) dots[i].classList.toggle('on', dots[i].dataset.c === c);
    if (!silent) { state.accent = c; save(state); }
  }

  /* apply saved prefs */
  if (state.font) setFont(state.font, true);
  if (state.accent) setAccent(state.accent, true);
  if (state.text) {
    Object.keys(state.text).forEach(function (k) {
      var el = document.querySelector('[data-key="' + k + '"]');
      if (el) el.innerHTML = state.text[k];
    });
  }

  /* font + color controls */
  $('fontsel').addEventListener('change', function () { setFont(this.value); });
  $('dots').addEventListener('click', function (e) {
    var d = e.target.closest('.dot'); if (d) setAccent(d.dataset.c);
  });

  /* edit mode */
  var editing = false;
  var editBtn = $('editBtn');
  editBtn.addEventListener('click', function () {
    editing = !editing;
    os.classList.toggle('editing', editing);
    var eds = document.querySelectorAll('[data-edit]');
    for (var i=0;i<eds.length;i++) eds[i].contentEditable = editing;
    editBtn.classList.toggle('on', editing);
    $('editTxt').textContent = editing ? 'Done' : 'Edit';
    if (editing) { var h = os.querySelector('.hero h1'); if (h) h.focus(); }
    else {
      state.text = state.text || {};
      var keyed = document.querySelectorAll('[data-key]');
      for (var j=0;j<keyed.length;j++) state.text[keyed[j].dataset.key] = keyed[j].innerHTML;
      save(state); toast('Saved on this device');
    }
  });

  /* toast */
  var toastEl = $('toast'); var toastT;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.hidden = true; }, 1800);
  }

  /* ---------- on-device generator ---------- */
  var W = {
    adj:['Pocket','Tiny','Glow','Dreamy','Daily','Hype','Mini','Soft','Bright','Lucky'],
    noun:['Drop','Club','Era','Moment','Crush','Wave','Fix','Pick','Edit','Kit'],
    hooks:['Not a want. A need.','The one your FYP keeps showing you.','Cheap thrill, big feeling.','Add to cart energy.','It\u2019s giving main character.','Small price. Loud flex.','Sold out is a vibe.','Your sign to treat yourself.','Built to be screenshotted.','The glow-up nobody saw coming.','Trust us, you\u2019ll keep it.','Tiny haul, huge serotonin.'],
    capStart:['POV:','No bc','Running, not walking, to','Obsessed isn\u2019t the word for','This is your sign to grab'],
    capEnd:['\u2014 link in bio \u2728','\u2014 before it\u2019s gone fr','\u2014 out now, go go go','\u2014 tag who needs this'],
    palettes:['sun-bleached coral + cream + a pop of lime','bubblegum pink + electric blue + buttery yellow','lavender haze + mint + soft white','tangerine + hot pink + grass green','Y2K chrome silver + candy purple + baby blue'],
    type:['a chunky rounded display face with playful sticker captions','bold condensed type over glossy product shots','soft bubbly headlines with hand-drawn doodle accents','retro groovy script paired with a clean grotesk'],
    shot:['product floating against a flat color block, hard sticker outline, faux drop shadow','hand holding the product mid-air with confetti specks','flat-lay on a textured pastel background with scattered stickers','close-up macro with water droplets and a glossy highlight']
  };
  function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
  function tc(s){ return s.replace(/\b\w/g,function(c){return c.toUpperCase();}); }
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }

  function generate(input){
    var core=(input||'').split(/,|\./)[0].trim();
    var kw=core.split(' ').slice(-1)[0]||'thing';
    var name=pick(W.adj)+' '+tc(kw);
    if(Math.random()>0.5) name=tc(kw)+' '+pick(W.noun);
    var heads=[],used={};
    while(heads.length<3){var h=pick(W.hooks);if(!used[h]){used[h]=1;heads.push(h);}}
    var cap=pick(W.capStart)+' '+(core||'this')+' '+pick(W.capEnd);
    var look='Palette: '+pick(W.palettes)+'. Type: '+pick(W.type)+'. Hero shot: '+pick(W.shot)+'.';
    return {name:name,heads:heads,cap:cap,look:look};
  }
  function renderResult(input){
    var r=generate(input), box=$('aiResult'), html='';
    html+='<h4>Drop name</h4><div class="drop-name">'+esc(r.name)+'</div>';
    html+='<h4>Headlines</h4><ul>';
    r.heads.forEach(function(h){ html+='<li><span>'+esc(h)+'</span><button class="cp" data-copy="'+esc(h)+'" aria-label="Copy"><i class="ti ti-copy"></i></button></li>'; });
    html+='</ul>';
    html+='<h4>TikTok caption</h4><div class="cap">'+esc(r.cap)+' <button class="cp" data-copy="'+esc(r.cap)+'" aria-label="Copy" style="margin-left:6px"><i class="ti ti-copy"></i></button></div>';
    html+='<h4>Design direction</h4><div class="look">'+esc(r.look)+'</div>';
    box.innerHTML=html; box.hidden=false;
    box.scrollIntoView({behavior:'smooth',block:'nearest'});
  }
  var aiIn=$('aiIn');
  $('aiSend').addEventListener('click', function(){ renderResult(aiIn.value.trim()||'a cheap viral gen-z product'); });
  aiIn.addEventListener('keydown', function(e){ if(e.key==='Enter') renderResult(aiIn.value.trim()||'a cheap viral gen-z product'); });
  var chips=document.querySelectorAll('.ai-chip');
  for(var ci=0;ci<chips.length;ci++){ (function(c){ c.addEventListener('click',function(){ aiIn.value=c.textContent; renderResult(c.textContent); }); })(chips[ci]); }
  $('aiResult').addEventListener('click', function(e){
    var b=e.target.closest('[data-copy]'); if(!b) return;
    var t=b.getAttribute('data-copy');
    if(navigator.clipboard) navigator.clipboard.writeText(t);
    toast('Copied');
  });

  /* ---------- room modals ---------- */
  var ROOMS = {
    'Idea Pop':{icon:'ti-bulb',blurb:'Brainstorm drops, hooks and viral concepts \u2014 then push the best one into a real campaign.',features:[['ti-bolt','Rapid concepts','Generate 10 drop ideas around any product or trend in seconds.'],['ti-flame','Hook finder','Turn a plain idea into a scroll-stopping hook.'],['ti-arrows-shuffle','Remix mode','Mash two trends together for something fresh.']]},
    'Copy Desk':{icon:'ti-pencil',blurb:'Write, rewrite, tone-shift and grammar-check every word \u2014 captions, headlines, taglines, emails.',features:[['ti-letter-case','Headlines & taglines','Punchy options you can edit inline and copy.'],['ti-message','Caption studio','Platform-ready captions with live character counts.'],['ti-spell-check','Polish pass','Grammar + tone fixes without losing your voice.']]},
    'Design Lab':{icon:'ti-palette',blurb:'Turn copy and SKUs into scroll-stopping visual directions \u2014 palettes, type, and shot ideas.',features:[['ti-color-swatch','Auto palettes','Trend-aware color sets matched to your product.'],['ti-typography','Type pairing','Display + body combos that feel on-brand.'],['ti-photo','Shot direction','Concrete hero-shot recipes for every drop.']]},
    'SKU Stories':{icon:'ti-package',blurb:'Organize your assortment visually and give every product a little story that sells.',features:[['ti-tags','Visual catalog','Drag products into collections and drops.'],['ti-book','Story per SKU','Auto-write a tiny narrative for each item.'],['ti-stack-2','Bundles','Group SKUs into sets that convert.']]},
    'Wireframe':{icon:'ti-layout-2',blurb:'Sketch landing pages fast with drag-and-drop sections \u2014 no design tools required.',features:[['ti-layout-board','Section blocks','Hero, grid, testimonial, CTA \u2014 snap them together.'],['ti-device-mobile','Mobile-first','Preview exactly how it stacks on phones.'],['ti-wand','Auto-fill','Drop your copy in and it lays itself out.']]},
    'Launch Pad':{icon:'ti-rocket',blurb:'Approvals, routing and launch plans so a drop goes live without anything slipping.',features:[['ti-checks','Approval routing','Send to teammates, track sign-offs.'],['ti-calendar','Launch plan','A countdown checklist to go-live.'],['ti-bell','Reminders','Gentle nudges so nothing is forgotten.']]},
    'Academy':{icon:'ti-school',blurb:'Bite-size lessons with an AI tutor \u2014 copywriting, color, drops, the whole craft.',features:[['ti-player-play','Micro-lessons','5-minute lessons you can do between tasks.'],['ti-robot','AI tutor','Ask questions and get coached as you work.'],['ti-route','Skill paths','Guided tracks tailored to your goals.']]},
    'Auto Flows':{icon:'ti-bolt',blurb:'Automate the boring bits \u2014 draft, design, review, approve and launch on autopilot.',features:[['ti-arrows-right','Visual flows','Chain steps together with one tap each.'],['ti-repeat','Triggers','Kick off a flow when a drop is ready.'],['ti-users','Team routing','Auto-assign the right person each step.']]},
    'Swipe Vault':{icon:'ti-bookmark',blurb:'Saved references, templates and swipe files so you always have somewhere to start.',features:[['ti-bookmarks','Save anything','Stash copy, layouts and screenshots.'],['ti-template','Templates','Drop, calendar, landing and catalog starters.'],['ti-search','Quick find','Tag and search your whole vault.']]}
  };
  var modalWrap=$('modalWrap');
  function openRoom(name){
    var r=ROOMS[name]; if(!r){ toast('Opening '+name+'\u2026'); return; }
    $('modalIco').innerHTML='<i class="ti '+r.icon+'"></i>';
    $('modalTitle').textContent=name;
    $('modalBlurb').textContent=r.blurb;
    var body=r.features.map(function(f){ return '<div class="feature"><div class="f-h"><i class="ti '+f[0]+'"></i> '+esc(f[1])+'</div><p>'+esc(f[2])+'</p></div>'; }).join('');
    body+='<button class="modal-cta" data-start="'+esc(name)+'"><i class="ti ti-sparkles"></i> Open '+esc(name)+'</button>';
    $('modalBody').innerHTML=body;
    modalWrap.hidden=false;
    document.body.style.overflow='hidden';
  }
  function closeRoom(){ modalWrap.hidden=true; document.body.style.overflow=''; }
  $('modalX').addEventListener('click', closeRoom);
  modalWrap.addEventListener('click', function(e){
    if(e.target===modalWrap){ closeRoom(); return; }
    var c=e.target.closest('[data-start]'); if(c){ closeRoom(); toast('Opening '+c.getAttribute('data-start')+'\u2026'); }
  });
  document.addEventListener('keydown', function(e){ if(e.key==='Escape') closeRoom(); });

  /* attach room handlers DIRECTLY to each element (robust, no delegation conflicts) */
  var roomEls=document.querySelectorAll('[data-room]');
  for(var ri=0;ri<roomEls.length;ri++){
    (function(el){
      el.addEventListener('click', function(ev){
        if(editing) return;
        ev.preventDefault();
        openRoom(el.getAttribute('data-room'));
      });
    })(roomEls[ri]);
  }
  $('tourBtn').addEventListener('click', function(){ if(!editing) openRoom('Idea Pop'); });

  /* ---------- install ---------- */
  var deferred=null;
  var installBar=$('install');
  var installLabel=installBar.querySelector('span');
  var installBtn=$('installBtn');

  function isStandalone(){
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }
  function isiOS(){ return /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream; }

  window.addEventListener('beforeinstallprompt', function(e){
    e.preventDefault(); deferred=e;
    if(!localStorage.getItem('goo.installDismissed') && !isStandalone()){
      installLabel.textContent='Add goo to your home screen';
      installBtn.style.display='';
      installBar.hidden=false;
    }
  });

  installBtn.addEventListener('click', function(){
    if(deferred){ deferred.prompt(); deferred.userChoice.then(function(){ deferred=null; installBar.hidden=true; }); }
  });
  $('installX').addEventListener('click', function(){
    installBar.hidden=true; localStorage.setItem('goo.installDismissed','1');
  });
  window.addEventListener('appinstalled', function(){ installBar.hidden=true; toast('Installed \u2014 find goo on your home screen'); });

  /* iOS has no beforeinstallprompt — show manual instructions instead */
  if(isiOS() && !isStandalone() && !localStorage.getItem('goo.installDismissed')){
    installLabel.textContent='Install: tap Share, then “Add to Home Screen”';
    installBtn.style.display='none';
    installBar.hidden=false;
  }

  /* ---------- service worker (only over http/https, not file://) ---------- */
  if ('serviceWorker' in navigator && location.protocol.indexOf('http')===0) {
    window.addEventListener('load', function(){ navigator.serviceWorker.register('./sw.js').catch(function(){}); });
  }
})();
