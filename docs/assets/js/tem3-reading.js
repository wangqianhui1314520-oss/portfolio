const motion=matchMedia('(prefers-reduced-motion: reduce)');
if(!motion.matches&&'IntersectionObserver' in window){
  const observer=new IntersectionObserver(list=>{
    for(const {target,isIntersecting} of list){
      if(!isIntersecting)continue;
      observer.unobserve(target);
      if(!motion.matches)target.animate([{transform:'translateY(13px)',opacity:.55},{transform:'none',opacity:1}],{duration:450,easing:'cubic-bezier(.2,.75,.2,1)'});
    }
  },{rootMargin:'0px 0px 30px 0px'});
  document.querySelectorAll('.timeline-item,main>section:not(:first-child)>h2,.browse-card-copy,.about-copy h2').forEach(node=>observer.observe(node));
}
// A direct visitor keeps the standard archive link. A visitor from the helix
// can also go straight back to that exact history entry.
const breadcrumb=document.querySelector('body.case-page .breadcrumb');
if(breadcrumb&&document.referrer){
  const previous=new URL(document.referrer);
  if(previous.origin===location.origin&&['/','/zh/','/en/','/immersive.html'].includes(previous.pathname)){
    const back=document.createElement('a');
    back.href=previous.href;back.className='t3-back';
    back.textContent=document.documentElement.lang==='en'?'← Back to orbit':'← 返回作品轨道';
    back.addEventListener('click',event=>{
      const last=window.navigation?.entries().at(window.navigation.currentEntry.index-1);
      if(!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&last?.url===previous.href&&history.length>1){event.preventDefault();history.back()}
    });
    breadcrumb.before(back);
  }
}
