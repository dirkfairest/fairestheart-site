(function(){
  // an iPhone or iPad gets the beta button in the tablet header (styles.css)
  if(/iPhone|iPad|iPod/.test(navigator.userAgent))document.documentElement.classList.add('ios');
  // A link such as ?src=2b says which post a visitor came from. It is handed to
  // Google Play as the install's source and kept in the links between pages;
  // nothing is stored in the browser or sent to us.
  var src=(/[?&]src=([\w-]{1,24})(?=&|#|$)/.exec(location.search)||[])[1];
  if(src)[].forEach.call(document.querySelectorAll('a[href]'),function(a){
    var h=a.getAttribute('href');
    if(h.indexOf('https://play.google.com/store/apps/details?')===0)
      a.href=h+'&referrer='+encodeURIComponent('utm_source='+src+'&utm_medium=post&utm_campaign=outreach');
    else if(/^[\w-]+\.html(#|$)/.test(h))a.href=h.replace('.html','.html?src='+src);
  });
  var nav=document.getElementById('nav'), btn=document.getElementById('menuBtn');
  btn.addEventListener('click',function(){var o=nav.classList.toggle('open');btn.setAttribute('aria-expanded',o?'true':'false')});
  // the three groups: a tap or Enter on the button opens one and closes the
  // others; Escape or a click elsewhere closes them all (hover needs no script)
  var grps=[].slice.call(nav.querySelectorAll('.grp'));
  function closeAll(except){grps.forEach(function(g){if(g!==except){g.classList.remove('open');g.querySelector('.grp-btn').setAttribute('aria-expanded','false')}})}
  grps.forEach(function(g){var b=g.querySelector('.grp-btn');b.addEventListener('click',function(e){e.stopPropagation();var o=g.classList.toggle('open');closeAll(g);b.setAttribute('aria-expanded',o?'true':'false')})});
  document.addEventListener('click',function(e){if(!nav.contains(e.target))closeAll()});
  // Narrow screens show each group's name as a plain caption over its links:
  // not a control there, so out of the tab order and hidden from speech output.
  var narrow=window.matchMedia&&window.matchMedia('(max-width:1140px)');
  function caps(){var n=!!(narrow&&narrow.matches);grps.forEach(function(g){var b=g.querySelector('.grp-btn');
    if(n){b.setAttribute('tabindex','-1');b.setAttribute('aria-hidden','true')}else{b.removeAttribute('tabindex');b.removeAttribute('aria-hidden')}})}
  caps();
  if(narrow){if(narrow.addEventListener)narrow.addEventListener('change',caps);else if(narrow.addListener)narrow.addListener(caps)}
  // Wide screens: the list also shows while focus is inside the group, so
  // Escape marks it shut (.shut) and puts focus back on the group's button.
  grps.forEach(function(g){
    function unshut(){g.classList.remove('shut')}
    g.addEventListener('mouseenter',unshut);
    g.addEventListener('focusout',function(e){if(!e.relatedTarget||!g.contains(e.relatedTarget))unshut()});
    g.querySelector('.grp-btn').addEventListener('click',unshut);
  });
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){
    var a=document.activeElement, wide=!(narrow&&narrow.matches);
    closeAll();nav.classList.remove('open');btn.setAttribute('aria-expanded','false');
    if(wide&&a)grps.forEach(function(g){if(g.contains(a)){g.classList.add('shut');g.querySelector('.grp-btn').focus()}});
  }});

  var cb=document.getElementById('copyBtn');
  if(cb)cb.addEventListener('click',function(){
    var t=document.getElementById('mail').textContent;
    function done(){cb.textContent='Copied';var st=document.getElementById('copyStatus');if(st)st.textContent='Address copied';setTimeout(function(){cb.textContent='Copy address';if(st)st.textContent=''},1600)}
    function sel(){var r=document.createRange();r.selectNodeContents(document.getElementById('mail'));var s=getSelection();s.removeAllRanges();s.addRange(r)}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done,sel)}else sel();
  });

  // live ECG strip: one synthetic PQRST beat at ~72 bpm, drawn the way the app draws it
  var c=document.getElementById('ecg'); if(!c)return; var g=c.getContext('2d');
  var W=c.width,H=c.height, secs=5, fs=130, N=secs*fs, buf=new Float32Array(N), t=0, phase=0, rr=0.83;
  // The strip moves for everyone who has not asked for less motion (Dirk,
  // 2026-10-12), and anyone can stop it with the button (WCAG 2.2.2). With
  // 'reduce motion' set it starts stopped: one still frame, no animation.
  var mq=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)');
  var paused=!!(mq&&mq.matches), reduce=false;
  function beat(x){ // x in seconds since R, returns µV
    var v=0;
    v+= 120*Math.exp(-Math.pow((x+0.20)/0.025,2));      // P
    v+= -140*Math.exp(-Math.pow((x+0.035)/0.009,2));    // Q
    v+= 1050*Math.exp(-Math.pow(x/0.011,2));            // R
    v+= -260*Math.exp(-Math.pow((x-0.035)/0.012,2));    // S
    v+= 230*Math.exp(-Math.pow((x-0.26)/0.055,2));      // T
    return v+(Math.random()-0.5)*24;
  }
  for(var i=0;i<N;i++){buf[i]=beat(phase); phase+=1/fs; if(phase>rr-0.3){phase=-0.3-rr+0.3; rr=0.78+Math.random()*0.1;}}
  var head=0; phase=0.2;
  function grid(){
    g.fillStyle='#151a23';g.fillRect(0,0,W,H);
    g.strokeStyle='rgba(255,255,255,.06)';g.lineWidth=1;g.beginPath();
    var px=W/secs/5; for(var x=0;x<=W;x+=px){g.moveTo(x+.5,0);g.lineTo(x+.5,H)}
    for(var y=0;y<=H;y+=px){g.moveTo(0,y+.5);g.lineTo(W,y+.5)}
    g.stroke();
    g.fillStyle='rgba(154,163,178,.8)';g.font='12px Roboto, sans-serif';
    g.fillText('1000',8,H*0.28);g.fillText('0',8,H*0.63);g.fillText('-1000',8,H*0.95);g.fillText('µV',W-26,16);
  }
  function draw(){
    grid();
    g.strokeStyle='#5fe3c8';g.lineWidth=2;g.lineJoin='round';g.shadowColor='rgba(95,227,200,.35)';g.shadowBlur=6;g.beginPath();
    var mid=H*0.6, sc=H*0.32/1000;
    for(var i=0;i<N;i++){var v=buf[(head+i)%N]; var x=i/N*W, y=mid-v*sc; if(i===0)g.moveTo(x,y);else g.lineTo(x,y)}
    g.stroke(); g.shadowBlur=0;
  }
  // Real time: 130 samples per second of wall clock, whatever the display's
  // refresh rate (a 120 Hz screen used to run the strip twice as fast).
  var last=0, carry=0;
  function tick(now){
    if(!last)last=now; var dt=Math.min((now-last)/1000,0.25); last=now;
    carry+=dt*fs; var n=Math.floor(carry); carry-=n;
    for(var k=0;k<n;k++){ buf[head]=beat(phase); head=(head+1)%N; phase+=1/fs; if(phase>rr-0.3){phase=-(rr-0.3); rr=0.78+Math.random()*0.1;} }
    if(n)draw(); if(!paused)requestAnimationFrame(tick);
  }
  draw(); if(!paused)requestAnimationFrame(tick);
  // The recording clock counts like the app's: starts where the picture starts.
  // It stands still while the strip is stopped.
  var clk=document.getElementById('rec-clock'), clkS=2*60+24, clkT=Date.now();
  function clock(){ if(paused||!clk)return; var s=clkS+Math.floor((Date.now()-clkT)/1000), h=Math.floor(s/3600), m=Math.floor(s%3600/60), x=s%60;
    clk.textContent=h+':'+(m<10?'0':'')+m+':'+(x<10?'0':'')+x; }
  if(clk)setInterval(clock,1000);
  var tg=document.getElementById('ecgToggle');
  function label(){tg.textContent=paused?'Play animation':'Stop animation'}
  if(tg){ tg.hidden=false; label();
    tg.addEventListener('click',function(){
      paused=!paused; label();
      if(paused){ if(clk){clkS+=Math.floor((Date.now()-clkT)/1000)} }
      else { last=0; carry=0; clkT=Date.now(); requestAnimationFrame(tick); }
    });
  }
})();
