/* Meridian: light reveals the work; shared geometry carries each interaction.
   Scoped to project surfaces and #selected-work. The home hero is untouched. */
(function(){
 'use strict';
 var reduce=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
 var ease='cubic-bezier(.16,1,.3,1)',running=new Set(),filterRects=new Map();
 function allowed(){return !reduce.matches&&!document.hidden;}
 function animate(element,frames,options){
  if(!element||!allowed()||!element.animate)return null;
  var animation=element.animate(frames,Object.assign({duration:620,easing:ease},options||{}));running.add(animation);
  function done(){running.delete(animation);}animation.finished.then(done,done);return animation;
 }
 function settle(){running.forEach(function(a){a.cancel();});running.clear();}
 if(reduce.addEventListener)reduce.addEventListener('change',function(){if(reduce.matches)settle();});
 document.addEventListener('visibilitychange',function(){if(document.hidden)settle();});

 // Keep native Arabic shaping and all descenders outside any clipping mask.
 var arrivalEase='cubic-bezier(.22,.65,.25,1)';
 document.querySelectorAll('.work-intro h1,.work-detail-title h1').forEach(function(title){
  animate(title,[{transform:'translateY(24px)',opacity:.15},{transform:'none',opacity:1}],{duration:1100,easing:arrivalEase});
 });
 var cards=Array.from(document.querySelectorAll('.work-card')),tokens=new WeakMap();
 function prepareImage(card){var img=card.querySelector('.work-picture img');if(!img)return Promise.resolve();img.loading='eager';return Promise.race([img.decode().catch(function(){}),new Promise(function(resolve){setTimeout(resolve,1800);})]);}
 function columnDelay(card){var peers=Array.from(card.parentElement.querySelectorAll('.work-card')).filter(function(c){return !c.hidden;}),columns=getComputedStyle(card.parentElement).gridTemplateColumns.split(' ').length;return (peers.indexOf(card)%columns)*130;}
 function revealCard(card,delay){
  if(card.hidden||card.dataset.workEntrance==='revealing'||card.dataset.workEntrance==='shown')return;
  var token={};tokens.set(card,token);
  prepareImage(card).then(function(){
   if(tokens.get(card)!==token||card.hidden)return;
   card.dataset.workEntrance='revealing';if(entranceObserver)entranceObserver.unobserve(card);
   var picture=card.querySelector('.work-picture'),caption=card.querySelector('.work-caption');
   var reveal=animate(card,[{clipPath:'inset(0 0 96% 0)',opacity:0},{clipPath:'inset(0)',opacity:1}],{duration:1300,delay:delay,easing:arrivalEase,fill:'both'});
   animate(picture,[{transform:'scale(1.09) translateY(12px)'},{transform:'none'}],{duration:1550,delay:delay,easing:arrivalEase,fill:'backwards'});
   animate(caption,[{transform:'translateY(18px)',opacity:0},{transform:'none',opacity:1}],{duration:850,delay:delay+280,easing:arrivalEase,fill:'backwards'});
   function finish(){if(tokens.get(card)===token)card.dataset.workEntrance='shown';if(reveal)reveal.cancel();}
   if(reveal)reveal.finished.then(finish,finish);else finish();
  });
 }
 var entranceObserver='IntersectionObserver' in window?new IntersectionObserver(function(entries){entries.forEach(function(entry){if(entry.isIntersecting)revealCard(entry.target,columnDelay(entry.target));});},{rootMargin:'0px 0px -10% 0px',threshold:0}):null;
 var preloadObserver='IntersectionObserver' in window?new IntersectionObserver(function(entries){entries.forEach(function(entry){if(entry.isIntersecting){prepareImage(entry.target);preloadObserver.unobserve(entry.target);}});},{rootMargin:'700px 0px'}):null;
 cards.forEach(function(card){
  if(allowed()&&entranceObserver){card.dataset.workEntrance='pending';entranceObserver.observe(card);if(preloadObserver)preloadObserver.observe(card);}
  card.addEventListener('focus',function(){tokens.set(card,{});card.dataset.workEntrance='shown';card.getAnimations().forEach(function(a){a.cancel();});if(entranceObserver)entranceObserver.unobserve(card);});
 });
 function exposeCards(){cards.forEach(function(card){tokens.set(card,{});card.dataset.workEntrance='shown';});if(entranceObserver)entranceObserver.disconnect();if(preloadObserver)preloadObserver.disconnect();}
 if(reduce.addEventListener)reduce.addEventListener('change',function(){if(reduce.matches)exposeCards();});
 document.addEventListener('visibilitychange',function(){if(document.hidden)exposeCards();});
 var observer='IntersectionObserver' in window?new IntersectionObserver(function(entries){
  entries.forEach(function(entry){if(!entry.isIntersecting)return;observer.unobserve(entry.target);var element=entry.target;if(!allowed())return;
   if(element.matches('.work-photo,.work-film')){
    animate(element,[{clipPath:'inset(0 0 25% 0)',transform:'translateY(28px)'},{clipPath:'inset(0)',transform:'none'}],{duration:1200,easing:arrivalEase});
   }else animate(element,[{transform:'translateY(22px)',opacity:.55},{transform:'none',opacity:1}],{duration:580});
  });
 },{rootMargin:'0px 0px -4% 0px',threshold:.05}):null;
 document.querySelectorAll('.work-photo,.work-film,.work-story,.work-facts,.work-return,.work-project-nav').forEach(function(element){if(observer)observer.observe(element);});
 animate(document.querySelector('.work-filters'),[{transform:'translateY(16px)',opacity:.2},{transform:'none',opacity:1}],{duration:900,delay:180,easing:arrivalEase});
 animate(document.querySelector('.work-intro>p,.work-detail-title>p'),[{transform:'translateY(12px)',opacity:.5},{transform:'none',opacity:1}],{duration:600,delay:120});

 // Keep surviving photographs connected while the visitor filters the grid.
 document.addEventListener('work:beforefilter',function(){filterRects.clear();document.querySelectorAll('[data-work-grid] .work-card').forEach(function(card){tokens.set(card,{});if(!card.hidden&&card.dataset.workEntrance!=='pending')filterRects.set(card,card.getBoundingClientRect());card.getAnimations({subtree:true}).forEach(function(a){a.cancel();});});});
 document.addEventListener('work:filter',function(){document.querySelectorAll('[data-work-grid] .work-card').forEach(function(card){if(card.hidden)return;if(!allowed()){card.dataset.workEntrance='shown';return;}var before=filterRects.get(card),after=card.getBoundingClientRect();if(before){card.dataset.workEntrance='shown';var dx=before.left-after.left,dy=before.top-after.top;if(Math.abs(dx)+Math.abs(dy)>2)animate(card,[{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'none'}],{duration:700,easing:arrivalEase});}else{card.dataset.workEntrance='pending';if(after.top<innerHeight*.9&&after.bottom>0)revealCard(card,columnDelay(card));else if(entranceObserver)entranceObserver.observe(card);}});animate(document.querySelector('.work-result'),[{opacity:.4},{opacity:1}],{duration:240});});

 // Project lead is the only scroll-driven photographic plane.
 var lead=document.querySelector('.work-lead:not(.work-lead--limited):not(.work-lead--static)');
 if(lead&&allowed()&&window.gsap&&window.ScrollTrigger){
  gsap.registerPlugin(ScrollTrigger);
  var plane=gsap.fromTo(lead.querySelector('img'),{yPercent:-2,scale:1.065},{yPercent:2,scale:1.065,ease:'none',scrollTrigger:{trigger:lead,start:'top bottom',end:'bottom top',scrub:.8}});
  if(reduce.addEventListener)reduce.addEventListener('change',function(){if(reduce.matches){if(plane.scrollTrigger)plane.scrollTrigger.kill();plane.kill();gsap.set(lead.querySelector('img'),{clearProps:'transform'});}});
 }
 if(document.querySelector('.work-index,.work-detail')){
  var progress=document.createElement('div');progress.className='work-scroll-progress';progress.setAttribute('aria-hidden','true');document.body.appendChild(progress);var scrollFrame=0;
  function updateProgress(){scrollFrame=0;var total=document.documentElement.scrollHeight-innerHeight;progress.style.transform='scaleX('+(total>0?Math.min(1,scrollY/total):0)+')';}
  addEventListener('scroll',function(){if(!scrollFrame&&allowed())scrollFrame=requestAnimationFrame(updateProgress);},{passive:true});updateProgress();
 }

 // Full-frame inspection grows from the exact photograph that was chosen.
 var firstPhoto=true;
 window.MeridianWorkMotion={
  showPhoto:function(image,source){
   image.getAnimations().forEach(function(a){a.cancel();});
   var origin=source.getBoundingClientRect(),target=image.getBoundingClientRect();
   if(firstPhoto&&target.width&&origin.bottom>0&&origin.top<innerHeight){
    animate(image,[{transform:'translate('+(origin.left+origin.width/2-target.left-target.width/2)+'px,'+(origin.top+origin.height/2-target.top-target.height/2)+'px) scale('+(origin.width/target.width)+')'},{transform:'none'}],{duration:560});
   }else animate(image,[{transform:'translateX(26px) scale(.985)',opacity:.4,clipPath:'inset(0 3% 0 3%)'},{transform:'none',opacity:1,clipPath:'inset(0)'}],{duration:380});
   firstPhoto=false;
  },
  closePhoto:function(image,source,done){
   firstPhoto=true;image.getAnimations().forEach(function(a){a.cancel();});
   if(!allowed()){done();return;}
   var origin=source.getBoundingClientRect(),target=image.getBoundingClientRect(),end={transform:'scale(.97)',opacity:0};
   if(target.width&&origin.bottom>0&&origin.top<innerHeight)end={transform:'translate('+(origin.left+origin.width/2-target.left-target.width/2)+'px,'+(origin.top+origin.height/2-target.top-target.height/2)+'px) scale('+(origin.width/target.width)+')',opacity:.3};
   var animation=animate(image,[{transform:'none',opacity:1},end],{duration:260});if(animation)animation.finished.then(done,done);else done();
  }
 };

 // Both project grids scrub films; the lens and dimensional tilt stay on home.
 var grid=document.querySelector('.work-grid--featured,[data-work-grid]');
 if(grid){
  var featured=grid.classList.contains('work-grid--featured');
  var lens=document.createElement('div');lens.className='work-color-lens';lens.setAttribute('aria-hidden','true');
  if((navigator.connection||{}).saveData)lens.style.display='none';
  if(featured&&(CSS.supports('backdrop-filter','grayscale(1)')||CSS.supports('-webkit-backdrop-filter','grayscale(1)')))grid.appendChild(lens);
  var active=null,raf=0,lx=-500,ly=-500,tx=-500,ty=-500,radius=0,targetRadius=0,warm=[];
  function permitted(){return allowed()&&fine.matches&&!(navigator.connection||{}).saveData;}
  function request(){if(!raf)raf=requestAnimationFrame(frame);}
  function frame(){
   raf=0;if(!permitted())return;
   lx+=(tx-lx)*.16;ly+=(ty-ly)*.16;radius+=(targetRadius-radius)*.16;
   lens.style.setProperty('--lens-x',lx+'px');lens.style.setProperty('--lens-y',ly+'px');lens.style.setProperty('--lens-r',radius+'px');
   var seeking=false;
   if(active&&active.video&&active.video.readyState>=1&&!active.video.seeking){var end=Math.max(0,active.video.duration-1/active.fps),wanted=active.progress*end,delta=wanted-active.video.currentTime;if(Math.abs(delta)>.025){try{active.video.currentTime=active.video.currentTime+delta*.5;seeking=true;}catch(ignore){}}}
   if(Math.abs(lx-tx)+Math.abs(ly-ty)+Math.abs(radius-targetRadius)>.2||seeking)request();
  }
  function stop(){if(active){active.card.classList.remove('work-preview-ready');active.card.style.setProperty('--work-rx','0deg');active.card.style.setProperty('--work-ry','0deg');if(active.video)active.video.pause();active=null;}}
  var previewObserver='IntersectionObserver' in window?new IntersectionObserver(function(entries){entries.forEach(function(entry){if(!entry.isIntersecting&&active&&entry.target===active.card)stop();});}):null;
  grid.querySelectorAll('[data-work-scrub]').forEach(function(card){
   var video=card.querySelector('.work-preview'),state={card:card,video:video,fps:Number(card.dataset.workFps)||24,progress:.5,loaded:false};
   function begin(){if(!permitted()||active===state)return;stop();active=state;
    if(video&&!state.loaded){state.loaded=true;video.src=card.dataset.workScrub;video.load();warm.push(state);while(warm.length>3){var old=warm.shift();if(old!==active){old.video.removeAttribute('src');old.video.load();old.loaded=false;}}}
    request();
   }
   if(video){video.addEventListener('loadedmetadata',request);video.addEventListener('seeked',function(){if(active!==state)return;card.classList.add('work-preview-ready');card.style.setProperty('--work-progress',String(video.currentTime/Math.max(.1,video.duration)));request();});video.addEventListener('error',function(){card.classList.remove('work-preview-ready');});}
   card.addEventListener('pointerenter',begin);
   card.addEventListener('pointermove',function(event){if(!permitted())return;begin();var rect=card.getBoundingClientRect(),x=(event.clientX-rect.left)/rect.width,y=(event.clientY-rect.top)/rect.height;state.progress=Math.max(0,Math.min(1,x));if(featured){card.style.setProperty('--mx',(x*rect.width)+'px');card.style.setProperty('--my',(y*rect.height)+'px');card.style.setProperty('--work-rx',((.5-y)*7)+'deg');card.style.setProperty('--work-ry',((x-.5)*9)+'deg');}request();},{passive:true});
   card.addEventListener('pointerleave',function(){if(active===state)stop();});
   if(previewObserver)previewObserver.observe(card);
  });
  grid.addEventListener('pointermove',function(event){if(!featured||!permitted())return;var rect=grid.getBoundingClientRect();tx=event.clientX-rect.left;ty=event.clientY-rect.top;targetRadius=340;request();},{passive:true});
  grid.addEventListener('pointerleave',function(){targetRadius=0;stop();request();});
  document.addEventListener('visibilitychange',function(){if(document.hidden){stop();cancelAnimationFrame(raf);raf=0;}});
  if(reduce.addEventListener)reduce.addEventListener('change',function(){if(reduce.matches){stop();cancelAnimationFrame(raf);raf=0;}});
  if('IntersectionObserver' in window)new IntersectionObserver(function(entries){if(!entries[0].isIntersecting){stop();cancelAnimationFrame(raf);raf=0;}},{threshold:0}).observe(grid);
  addEventListener('pagehide',stop);
  document.addEventListener('work:beforefilter',function(){stop();cancelAnimationFrame(raf);raf=0;});
 }
 document.documentElement.dataset.workMotion='ready';
})();
