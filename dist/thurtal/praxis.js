'use strict';
(()=>{
 const get=id=>document.getElementById(id);
 const mail=get('team-mail');
 // Compose the handover from the same wording as the visible brief.
 const job=get('handoff-text');
 const body=[...job.children].map(c=>c.innerHTML.replace(/<br\s*\/?>/gi,'\n')).join('\n\n');
 mail.href='mailto:?subject='+encodeURIComponent('Thurtal Immobilien · Anfrage aus dem Ratgeber')+'&body='+encodeURIComponent(body.replaceAll('&amp;','&'));
 mail.hidden=false;
 const story=get('geschichte');
 const openStory=()=>{if(location.hash==='#geschichte')story.open=true};
 openStory();
 addEventListener('hashchange',openStory);
 document.querySelector('.draftlink').addEventListener('click',()=>story.open=true);
 const post=get('post-copy');
 get('storycopy').onclick=()=>copy(post.innerText+'\n'+post.querySelector('a').href);
 const share=get('native-share');
 if(navigator.share){
   share.hidden=false;
   share.onclick=async()=>{
    const url=share.previousElementSibling.dataset.copy;
    try{await navigator.share({title:'Der 3-Minuten-Check für lokale KMU',text:'Fünf Fragen zur eigenen Website. Die Auswertung funktioniert ohne Anmeldung.',url})}
    catch(e){if(e.name!=='AbortError')await copy(url)}
   };
 }
})();
