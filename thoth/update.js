/* Thoth update check: same idea as Wamda. version.json is published with every release. */
(function(){
  var CODE=100, NAME='1.0';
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
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
