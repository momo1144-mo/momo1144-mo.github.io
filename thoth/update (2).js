/* Thoth update check: same idea as Wamda. version.json is published with every release. */
(function(){
  var CODE=345, NAME='3.4.5';
  var REMOTE='https://raw.githubusercontent.com/momo1144-mo/thoth/main/version.json';
  var native=!!window.ThothNative, desktop=!!window.ThothDesktop;
  var kind=native?'apk':(desktop?'exe':'web');
  window.THOTH_VERSION={code:CODE,name:NAME,kind:kind};
  function banner(text,btnText,onclick){
    if(document.getElementById('thUpd'))return;
    var d=document.createElement('div');d.id='thUpd';d.dir='rtl';
    d.style.cssText='position:fixed;top:0;left:0;right:0;z-index:99999;display:flex;gap:10px;align-items:center;justify-content:space-between;padding:10px 14px;background:linear-gradient(90deg,#7a0a18,#ce1126);color:#f6f3ee;font:600 14px/1.4 Almarai,Tajawal,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.6)';
    var t=document.createElement('span');t.textContent=text;t.style.flex='1';
    var b=document.createElement('button');b.textContent=btnText;
    b.style.cssText='border:0;border-radius:999px;padding:8px 16px;background:#f6f3ee;color:#7a0a18;font:700 13px Almarai,Tajawal,sans-serif;cursor:pointer';
    b.onclick=onclick;
    var x=document.createElement('button');x.textContent='✕';x.setAttribute('aria-label','إغلاق');
    x.style.cssText='border:0;background:transparent;color:#f6f3ee;font-size:16px;cursor:pointer';
    x.onclick=function(){d.remove()};
    d.appendChild(t);d.appendChild(b);d.appendChild(x);document.body.appendChild(d);
  }
  function open(u){
    if(desktop&&window.ThothDesktop.openExternal)window.ThothDesktop.openExternal(u);
    else window.open(u,'_blank');
  }
  function reloadFresh(){
    var p=(window.caches&&caches.keys)?caches.keys().then(function(k){return Promise.all(k.map(function(n){return caches.delete(n)}))}):Promise.resolve();
    p.then(function(){return navigator.serviceWorker&&navigator.serviceWorker.getRegistrations?navigator.serviceWorker.getRegistrations():[]})
     .then(function(rs){return Promise.all(rs.map(function(r){return r.unregister()}))})
     .then(function(){location.reload()},function(){location.reload()});
  }
  function check(){
    fetch(REMOTE+'?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(v){
      if(!v||!(v.versionCode>CODE))return;
      var log=v.changelog?('\n'+v.changelog):'';
      if(kind==='web') banner('في نسخة جديدة من تحوت ('+v.versionName+')'+(v.changelog?': '+v.changelog.split('\n')[0]:''),'حدّث دلوقتي',reloadFresh);
      else banner('نسخة جديدة من تحوت ('+v.versionName+') جاهزة'+(v.changelog?': '+v.changelog.split('\n')[0]:''),'نزّل التحديث',function(){open(kind==='apk'?(v.apk||v.page):(v.exe||v.page))});
    }).catch(function(){});
  }
  function start(){
    check();
    setInterval(check,30*60*1000);
    document.addEventListener('visibilitychange',function(){if(!document.hidden)check()});
    if(kind==='web'&&'serviceWorker'in navigator){
      var had=!!navigator.serviceWorker.controller;
      navigator.serviceWorker.register('sw.js').then(function(reg){
        reg.addEventListener('updatefound',function(){
          var w=reg.installing;if(!w)return;
          w.addEventListener('statechange',function(){
            if(w.state==='installed'&&navigator.serviceWorker.controller)banner('في نسخة جديدة من تحوت','حدّث دلوقتي',reloadFresh);
          });
        });
      }).catch(function(){});
    }
  }

  /* Download panel: only on the website */
  function dlPanel(){
    if(document.getElementById('thDl'))return;
    var apk='https://github.com/momo1144-mo/thoth/releases/download/v3.4.5/Thoth-3.4.5.apk';
    var exe='https://github.com/momo1144-mo/thoth/releases/download/v3.4.5/Thoth-Setup-3.4.5.exe';
    var o=document.createElement('div');o.id='thDl';o.dir='rtl';
    o.style.cssText='position:fixed;inset:0;z-index:99998;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:18px;font-family:Almarai,Tajawal,sans-serif';
    var c=document.createElement('div');
    c.style.cssText='width:100%;max-width:380px;background:rgba(16,16,20,.96);border:1px solid rgba(255,255,255,.14);border-radius:20px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.8);color:#f6f3ee';
    function btn(t,href,primary){var a=document.createElement('a');a.href=href;a.target='_blank';a.rel='noopener';a.textContent=t;a.style.cssText='display:block;text-align:center;text-decoration:none;padding:13px 16px;border-radius:14px;margin-top:10px;font-weight:700;font-size:15px;'+(primary?'background:linear-gradient(135deg,#ff2d45,#7a0a18);color:#fff;box-shadow:0 6px 16px rgba(206,17,38,.4)':'background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);color:#f6f3ee');return a}
    var st=document.createElement('div');st.style.cssText='height:4px;background:linear-gradient(90deg,#ce1126 0 33.3%,#f6f3ee 33.3% 66.6%,#1a1a1e 66.6%)';
    var b=document.createElement('div');b.style.cssText='padding:20px 20px 18px';
    var h=document.createElement('div');h.textContent='نزّل تحوت';h.style.cssText='font-family:Amiri,serif;font-size:26px;margin-bottom:4px';
    var p=document.createElement('div');p.textContent='اختار نسخة جهازك. النسخ دي بتتحدث لوحدها وبتقولك لما تنزل نسخة جديدة.';p.style.cssText='font-size:13px;color:#a9a6a0;line-height:1.6';
    b.appendChild(h);b.appendChild(p);
    b.appendChild(btn('تطبيق أندرويد (APK)',apk,true));
    b.appendChild(btn('برنامج ويندوز (EXE)',exe,false));
    var ip=document.createElement('div');ip.style.cssText='margin-top:12px;padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.05);font-size:13px;line-height:1.7;color:#d8d5cf';
    ip.textContent='آيفون: افتح الموقع ده في Safari، اضغط زر المشاركة، واختار «إضافة إلى الشاشة الرئيسية». هتلاقي تحوت زي أي تطبيق.';
    b.appendChild(ip);
    var cl=document.createElement('button');cl.textContent='إغلاق';cl.style.cssText='margin-top:12px;width:100%;border:0;background:transparent;color:#a9a6a0;font:600 14px Almarai,Tajawal,sans-serif;padding:8px;cursor:pointer';cl.onclick=function(){o.remove()};
    b.appendChild(cl);c.appendChild(st);c.appendChild(b);o.appendChild(c);
    o.onclick=function(e){if(e.target===o)o.remove()};
    document.body.appendChild(o);
  }
  function mkDlBtn(cls){
    var a=document.createElement('button');a.type='button';a.className='thDlBtn '+(cls||'');a.textContent='نزّل التطبيق';a.onclick=function(){var d=document.getElementById('drawer');if(d&&d.classList.contains('open')){var bd=document.getElementById('backdrop');d.classList.remove('open');if(bd)bd.classList.add('hidden')}dlPanel()};return a;
  }
  function addDl(){
    if(kind!=='web')return;
    var dr=document.getElementById('drawer');
    if(!document.getElementById('thDlCss')){
      var st=document.createElement('style');st.id='thDlCss';
      st.textContent='#drawer .d-dl{display:flex;align-items:center;gap:11px;background:rgba(206,17,38,.16);border:1px solid rgba(206,17,38,.5);color:#fff;padding:12px;border-radius:14px;font-size:15px;font-weight:700;text-align:start;margin:6px 0;width:100%;cursor:pointer;font-family:inherit}#drawer .d-dl .ic{color:var(--gold,#f3c04a);font-size:19px;width:24px;text-align:center;flex-shrink:0}#drawer .d-dl:active{background:rgba(206,17,38,.35)}';
      document.head.appendChild(st);
    }
    var APK='https://github.com/momo1144-mo/thoth/releases/download/v3.4.5/Thoth-3.4.5.apk',EXE='https://github.com/momo1144-mo/thoth/releases/download/v3.4.5/Thoth-Setup-3.4.5.exe';
    function lk(t,h,p){return '<a href="'+h+'" target="_blank" rel="noopener" style="display:block;text-align:center;text-decoration:none;padding:11px 10px;border-radius:12px;font:700 14px Almarai,Tajawal,sans-serif;'+(p?'background:linear-gradient(135deg,#ff2d45,#7a0a18);color:#fff':'background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.16);color:#f6f3ee')+'">'+t+'</a>'}
    var ip='<div style="font-size:12px;line-height:1.6;color:#a9a6a0;margin-top:8px">\u0622\u064A\u0641\u0648\u0646: \u0627\u0641\u062A\u062D \u0627\u0644\u0645\u0648\u0642\u0639 \u0641\u064A Safari \u2190 \u0645\u0634\u0627\u0631\u0643\u0629 \u2190 \u00AB\u0625\u0636\u0627\u0641\u0629 \u0625\u0644\u0649 \u0627\u0644\u0634\u0627\u0634\u0629 \u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629\u00BB</div>';
    if(dr&&!dr.querySelector('.thDlBtn')){
      var hist=dr.querySelector('.d-tab[data-tab="history"]'),a=document.createElement('div');
      a.className='thDlBtn d-dl';a.style.cssText='display:block;padding:12px';
      a.innerHTML='<div style="display:flex;align-items:center;gap:11px;margin-bottom:10px"><span class="ic">\uD80C\uDFCF</span>\u0646\u0632\u0651\u0644 \u0627\u0644\u062A\u0637\u0628\u064A\u0642</div><div style="display:grid;gap:8px">'+lk('\u0623\u0646\u062F\u0631\u0648\u064A\u062F (APK)',APK,1)+lk('\u0648\u064A\u0646\u062F\u0648\u0632 (EXE)',EXE,0)+'</div>'+ip;
      if(hist&&hist.parentNode)hist.parentNode.insertBefore(a,hist.nextSibling);
    }
    var ab=document.getElementById('authBody');
    if(ab&&ab.parentNode&&!ab.parentNode.querySelector('.thDlBtn')){
      var a2=document.createElement('div');a2.className='thDlBtn';a2.style.cssText='margin-top:14px;padding:14px;border-radius:16px;border:1px solid rgba(206,17,38,.5);background:rgba(206,17,38,.12)';
      a2.innerHTML='<div style="font:700 15px Almarai,Tajawal,sans-serif;color:#f6f3ee;margin-bottom:10px;text-align:center">\u0646\u0632\u0651\u0644 \u062A\u062D\u0648\u062A \u0639\u0644\u0649 \u062C\u0647\u0627\u0632\u0643</div><div style="display:grid;gap:8px">'+lk('\u0623\u0646\u062F\u0631\u0648\u064A\u062F (APK)',APK,1)+lk('\u0648\u064A\u0646\u062F\u0648\u0632 (EXE)',EXE,0)+'</div>'+ip;
      ab.parentNode.appendChild(a2);
    }
  }
  if(kind==='web'){new MutationObserver(addDl).observe(document.documentElement,{childList:true,subtree:true});if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addDl);else addDl();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

/* v3.4.6 (2026-12-22): the free keyless text provider stopped answering browser
   requests (400 invalid model alias, 402 free limit on every alias). Answer from the
   keyless OVH pool first, keep the old provider chain as the fallback, and make the
   final failure message say what actually happened instead of «مش رايق». */
(function(){
  function patch(){
    if(window.__thothOvhFirst) return;
    if(typeof window.askThothStream!=='function'||typeof window.ovhBurst!=='function') return;
    var orig=window.askThothStream;
    if(String(orig).indexOf('__thothInlineOvh')>=0){
      /* the page itself already answers from the OVH pool first; only keep the message fix */
      window.__thothOvhFirst=true;
    } else {
    window.__thothOvhFirst=true;
    window.askThothStream=async function(messages,feed,opts){
      try{
        var ob=await window.ovhBurst(messages);
        if(ob){
          var c=(typeof window.cleanAnswer==='function')?window.cleanAnswer(ob):ob;
          var broken=(typeof window.looksBroken==='function')?window.looksBroken(c,messages):false;
          if(c&&String(c).trim()&&!broken){
            if(feed&&feed.q){for(var i=0;i<c.length;i++)feed.q.push(c[i]);feed.done=true;}
            return c;
          }
        }
      }catch(e){}
      return orig.apply(this,arguments);
    };
    }
    var ob2=window.addBubble;
    if(typeof ob2==='function'&&!window.__thothBusyMsg){
      window.__thothBusyMsg=true;
      window.addBubble=function(kind,text){
        if(typeof text==='string'&&text.indexOf('تحوت مش رايق دلوقتي')===0){
          text='مزوّدات النماذج المجانية اللي تحوت بيستخدمها مش بترد دلوقتي (حد الاستخدام أو تعطّل عندهم). جرّب تبعت تاني بعد دقيقة.';
        }
        return ob2.apply(this,arguments);
      };
    }
  }
  patch();
  document.addEventListener('DOMContentLoaded',patch);
  var n=0,t=setInterval(function(){patch();if(window.__thothOvhFirst||++n>60)clearInterval(t);},250);
})();
