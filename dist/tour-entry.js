(() => {
 const wide = matchMedia('(min-width: 761px) and (hover: hover) and (pointer: fine)');
 for (const entry of document.querySelectorAll('.tour-entry')) {
   const template = entry.querySelector('template.tour-embed');
   const cover = entry.querySelector('.tour-start');
   if (!template || !cover) continue;
   let frame;
   function sync() {
     if (!wide.matches) {
       if (frame) { frame.remove(); frame = undefined; }
       cover.hidden = false;
       entry.classList.remove('has-tour-embed');
       return;
     }
     if (frame) return;
     frame = template.content.firstElementChild.cloneNode(true);
     cover.hidden = true;
     entry.classList.add('has-tour-embed');
     entry.append(frame);
   }
   sync();
   if (wide.addEventListener) wide.addEventListener('change', sync);
   else if (wide.addListener) wide.addListener(sync);
 }
})();
