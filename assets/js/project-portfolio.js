/* Progressive filters and full-frame photographs. Static links and films
   remain usable without JavaScript. The homepage hero has no handlers here. */
(function(){
 'use strict';
 var form=document.querySelector('[data-work-filters]');
 var ar=document.documentElement.lang==='ar';
 if(form){
  var buttons=Array.from(form.querySelectorAll('[data-category]')),cards=Array.from(document.querySelectorAll('[data-work-group]'));
  var byCategory=new Map(buttons.map(function(button){return [button.dataset.category,button];}));
  var subgroups=Array.from(form.querySelectorAll('[data-work-parent]'));
  var category=new URL(location.href).searchParams.get('category');
  if(!byCategory.has(category))category='all';
  var count=document.querySelector('[data-work-count]'),empty=document.querySelector('[data-work-empty]'),reset=Array.from(document.querySelectorAll('[data-work-reset]'));
  function apply(save){
   document.dispatchEvent(new Event('work:beforefilter'));
   var visible=0;
   var selected=byCategory.get(category),parent=selected.dataset.parentCategory||category;
   cards.forEach(function(card){
    var group=card.dataset.workGroup,button=byCategory.get(group);
    card.hidden=!(category==='all'||group===category||(button&&button.dataset.parentCategory===category));
    if(!card.hidden)visible++;
   });
   buttons.forEach(function(button){
    button.setAttribute('aria-pressed',String(button===selected));
    if(button.hasAttribute('aria-expanded'))button.setAttribute('aria-expanded',String(button.dataset.category===parent));
   });
   subgroups.forEach(function(subgroup){subgroup.hidden=subgroup.dataset.workParent!==parent;});
   count.textContent=visible.toLocaleString(ar?'ar':'en');empty.hidden=visible>0;
   if(save){var url=new URL(location.href);if(category==='all')url.searchParams.delete('category');else url.searchParams.set('category',category);url.searchParams.delete('q');try{history.replaceState(null,'',url.href);}catch(ignore){}}
   document.dispatchEvent(new Event('work:filter'));
  }
  buttons.forEach(function(button){button.addEventListener('click',function(){if(category===button.dataset.category)return;category=button.dataset.category;apply(true);});});
  reset.forEach(function(button){button.addEventListener('click',function(){category='all';apply(true);buttons[0].focus();});});apply(false);
 }
 var photos=Array.from(document.querySelectorAll('[data-work-photo]')),dialog=document.querySelector('.work-lightbox');
 if(dialog&&typeof dialog.showModal==='function'){
  var image=dialog.querySelector('img'),original=dialog.querySelector('.work-original'),status=dialog.querySelector('.work-lightbox-count'),error=dialog.querySelector('.work-photo-error'),index=0,opener=null,previousOverflow='';
  var photoToken=0,closing=false;
  function show(next){index=(next+photos.length)%photos.length;var source=photos[index],token=++photoToken;error.hidden=true;image.hidden=false;image.src=source.href;image.alt=source.querySelector('img').alt;original.href=source.href;status.textContent=(index+1)+' / '+photos.length;image.decode().then(function(){if(token===photoToken&&dialog.open&&window.MeridianWorkMotion)window.MeridianWorkMotion.showPhoto(image,source);}).catch(function(){});}
  function close(){if(closing)return;closing=true;photoToken++;function finish(){dialog.close();closing=false;}if(window.MeridianWorkMotion)window.MeridianWorkMotion.closePhoto(image,photos[index],finish);else finish();}
  photos.forEach(function(photo,i){photo.addEventListener('click',function(event){if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();opener=photo;previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';show(i);dialog.showModal();dialog.querySelector('[data-photo-close]').focus();});});
  dialog.querySelector('[data-photo-close]').addEventListener('click',close);dialog.querySelector('.work-photo-prev').addEventListener('click',function(){show(index-1);});dialog.querySelector('.work-photo-next').addEventListener('click',function(){show(index+1);});
  dialog.addEventListener('cancel',function(event){event.preventDefault();close();});
  dialog.addEventListener('close',function(){document.body.style.overflow=previousOverflow;if(opener)opener.focus({preventScroll:true});image.removeAttribute('src');});
  dialog.addEventListener('keydown',function(event){if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();show(index+(event.key==='ArrowRight'?1:-1));}});
  image.addEventListener('error',function(){image.hidden=true;error.hidden=false;});
  var touch=null;dialog.querySelector('.work-lightbox-stage').addEventListener('touchstart',function(event){if(event.touches.length===1)touch={x:event.touches[0].clientX,y:event.touches[0].clientY};},{passive:true});dialog.querySelector('.work-lightbox-stage').addEventListener('touchend',function(event){if(!touch)return;var dx=event.changedTouches[0].clientX-touch.x,dy=event.changedTouches[0].clientY-touch.y;touch=null;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5)show(index+(dx<0?1:-1));},{passive:true});
 }
 document.querySelectorAll('.work-film video').forEach(function(video){video.addEventListener('error',function(){var warning=video.parentElement.querySelector('.work-video-error');if(warning)warning.hidden=false;});video.addEventListener('play',function(){document.querySelectorAll('.work-film video').forEach(function(other){if(other!==video)other.pause();});});});
 function openLegacyProject(){var legacy=location.hash.match(/^#(?:project=|project-|proj-)([a-z0-9-]+)$/);if(legacy){var target=document.getElementById('proj-'+legacy[1]);if(target&&target.classList.contains('work-card'))location.replace(target.href);}}
 window.addEventListener('hashchange',openLegacyProject);openLegacyProject();
})();
