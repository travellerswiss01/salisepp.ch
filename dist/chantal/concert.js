'use strict';(()=>{const $=id=>document.getElementById(id);const root=$('root');const publicView=true;const localApp=location.protocol==='file:';document.body.classList.toggle('audience',publicView);const {t}=Stage;const records={Solace:['solace-single/1848973687','Single'], 'Magical Moments':['timeless-ep/1606950624',t("Auf der EP Timeless","From the EP Timeless","Sur l’EP Timeless","Dall’EP Timeless")], 'Trust the process':['trust-the-process-ep/1753494613','EP']};
let tab=Stage.first,track='';Stage.init();
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const moodList=[[t("Meditieren","Meditate","Méditer","Meditare"),'Solace','<path d="M3 10c3 0 3-2 6-2s3 2 6 2 3-2 6-2M3 15c3 0 3-2 6-2s3 2 6 2 3-2 6-2"/>'],[t("Konzentrieren","Focus","Concentration","Concentrarsi"),'Magical Moments','<path d="M7 4H4v3m13-3h3v3M4 17v3h3m13-3v3h-3"/><circle cx="12" cy="12" r="3"/>'],[t("Einschlafen","Sleep","Dormir","Dormire"),'Trust the process','<path d="M20 15A8.5 8.5 0 0 1 9 4a8.5 8.5 0 1 0 11 11Z"/>']];
let moodChoice='',ytPending=false,ytPlayers=[];
function strings(){return '<svg class="strings" aria-hidden="true" viewBox="0 0 480 28" preserveAspectRatio="none"><path d="M-12 10 Q48 4 108 10 T228 10 T348 10 T468 10 T588 10"/><path d="M-12 14 Q48 21 108 14 T228 14 T348 14 T468 14 T588 14"/><path d="M-12 18 Q48 13 108 18 T228 18 T348 18 T468 18 T588 18"/></svg>'}
function ytUrl(id,auto=false){const u=new URL('https://www.youtube-nocookie.com/embed/'+id);if(!localApp){u.searchParams.set('enablejsapi','1');u.searchParams.set('origin',location.origin)}if(auto)u.searchParams.set('autoplay','1');return u.href}
function waves(){if(localApp)return;ytPlayers=ytPlayers.filter(([frame,player])=>{if(frame.isConnected)return true;try{player.destroy()}catch{}return false});const frames=Array.from(root.querySelectorAll('iframe[data-youtube-wave]'));if(!frames.length)return;
if(!window.YT?.Player){if(ytPending)return;ytPending=true;window.onYouTubeIframeAPIReady=waves;const script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';script.async=true;document.head.append(script);return;}
frames.forEach(frame=>{if(ytPlayers.some(([f])=>f===frame))return;const panel=frame.closest('[data-wave-panel]');const paint=n=>{if(frame.isConnected&&panel){panel.classList.toggle('is-playing',n===1);if(n===1&&!listener.paused)listener.pause()}};try{const player=new window.YT.Player(frame,{events:{onReady:e=>paint(e.target.getPlayerState()),onStateChange:e=>paint(e.data),onError:()=>paint(-1)}});ytPlayers.push([frame,player]);}catch{}});}
const coverSnow='https://res.eventfrog.net/chantal-konzertreihe-01-dezember-12--35TK9POS.webp';
function filmCover(){return `<div class="film-stage"><figure><img src="${coverSnow}" alt="Originalplakat zum Konzert Snowflakes" width="1000" height="610" loading="lazy" decoding="async"><figcaption>Snowflakes · Brunnen · Bild: Stefanie Rittler</figcaption></figure><div class="filmcopy"><span class="eyebrow">${t("Konzertarchiv · 12. Dezember 2026","Archive · 12 December 2026","Archives · 12 décembre 2026","Archivio · 12 dicembre 2026")}</span><h3>Snowflakes</h3><p>${t("Ein Winterabend am Flügel.","A winter evening at the piano.","Un soir d’hiver au piano.","Una sera invernale al piano.")}</p><p>${t("Eine 360°-Aufzeichnung ist noch nicht erhältlich.","No 360° recording available.","Aucun enregistrement à 360° disponible.","Registrazione a 360° non disponibile.")}</p><a href="https://eventfrog.ch/en/p/concerts/other-music-genres/snowflakes-brunnen-7516524723582279510.html" target="_blank" rel="noopener">${t("Zum Originalprogramm","Original programme","Programme original","Programma originale")}</a></div></div>`}
function watchFree(){return `<figure class="artist-cover replay-preview" data-wave-panel><iframe data-youtube-wave src="${ytUrl('U9_Kvrkchqw')}" loading="lazy" title="Chantal Largier spielt Carol of the Bells" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>${strings()}<figcaption><strong>Carol of the Bells · ${t("Originalaufnahme","Original recording","Enregistrement original","Registrazione originale")}</strong><a href="https://www.youtube.com/watch?v=U9_Kvrkchqw" target="_blank" rel="noopener">${t("Auf YouTube ansehen","Watch on YouTube","Voir sur YouTube","Guarda su YouTube")}</a></figcaption></figure>`}
const loadingText=t('Lädt …','Loading …','Chargement …','Caricamento …');
const audioFiles={'Solace':'solace.mp3','Magical Moments':'magical-moments.mp3','Trust the process':'trust-the-process.mp3'};
let liveSong='',audioNotice='',audioWaiting=false,audioAttempt=0;
const listener=document.createElement('audio');listener.preload='none';listener.id='originalAudio';document.body.append(listener);
const listenDialog=document.createElement('dialog');listenDialog.className='listen-dialog';listenDialog.setAttribute('aria-label',t('Hörmodus','Player','Écoute','Ascolto'));document.body.append(listenDialog);
const back15=t('15 Sekunden zurück','Back 15 seconds','Reculer de 15 secondes','Indietro di 15 secondi');
const next15=t('15 Sekunden vor','Forward 15 seconds','Avancer de 15 secondes','Avanti di 15 secondi');
const clockButtons=[[-15,back15],[15,next15]].map(([delta,title])=>`<button class="jump-time" type="button" data-jump="${delta}" aria-label="${title}" disabled><svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><g transform="${delta<0?'':'translate(32 0) scale(-1 1)'}"><path d="M7.3 8a12 12 0 1 1-3.1 8M7.3 2v6h6"/></g></svg><span>15</span></button>`).join('');
const listenSvg=(playing)=>playing?'<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M8 4.8 20 12 8 19.2z"/></svg>';
const fmtTime=n=>Number.isFinite(n)?Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0'):'0:00';
const audioOn=x=>liveSong===x&&!listener.paused&&!listener.ended;
const starLayer=Array.from({length:78},(_,i)=>`<i style="--x:${(i*331+17)%997/10}%;--y:${(i*i*37+143)%993/10}%;--sz:${i%7===0?2:1}px;--op:${.34+(i%5)*.12};--t:${5+i%8}s;--d:-${i%11}s"></i>`).join('');
function salonCover(release,size=316){
 return 'https://is1-ssl.mzstatic.com/image/thumb/'+release[3]+'/artwork.jpg/'+size+'x'+size+'bf.webp';
}
function musicRoom(x,immersive=false){
 const slug=records[x][0],label=esc(x),album=releases.find(r=>r[2]===slug);
 const title=immersive?'h2':'h1';
 const expand=t('Hörmodus','Full player','Plein écran','Schermo intero');
 return `<section class="music-room salon-player" data-player="${label}" aria-label="${label} · Chantal Largier">
  <img class="salon-cover" src="${salonCover(album,600)}" alt="" width="600" height="600" decoding="async" fetchpriority="high">
  <div class="listen-inner">
   <div class="salon-meta">
    <span>Chantal Largier</span>
    <${title}>${label}</${title}>
   </div>
   <div class="music-controls">
    <button type="button" class="play-key" data-audio-play="${label}" aria-label="${label}">${listenSvg(audioOn(x))}</button>
    ${immersive?clockButtons:`<button type="button" class="salon-expand" data-listen="${label}" aria-haspopup="dialog">
     <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8V3h5m4 0h5v5m0 4v5h-5m-4 0H3v-5"/></svg>${expand}</button>`}
   </div>
   <div class="salon-time">
    <input class="music-seek" data-seek="${label}" type="range" min="0" max="1" step="1" value="0" aria-label="${t('Wiedergabeposition','Playback position','Position de lecture','Posizione di riproduzione')}" disabled>
    <div class="music-times"><span data-time>0:00</span><span data-length>–:––</span></div>
   </div>
   <p class="audio-error" data-audio-message aria-live="polite"></p>
   <div class="salon-services">
    <a href="https://music.apple.com/us/album/${slug}" target="_blank" rel="noopener noreferrer">Apple Music <span aria-hidden="true">↗</span></a>
    ${x==='Solace'?'<a href="https://open.spotify.com/album/6dMFisDXPTvNOqGusgAqda" target="_blank" rel="noopener noreferrer">Spotify <span aria-hidden="true">↗</span></a>':''}
   </div>
  </div>
 </section>`;
}
function audioUI(){
 const minibar=$('miniPlayer');if(minibar){const exists=!!liveSong&&!listener.ended&&!listener.error&&tab!=='klavier'&&tab!=='live';minibar.hidden=!exists;document.body.classList.toggle('has-mini',exists);minibar.style.setProperty('--mini-p',(exists&&Number.isFinite(listener.duration)&&listener.duration>0?100*listener.currentTime/listener.duration:0)+'%');}

 const home=root.querySelector('[data-home-audio]');if(home){home.classList.toggle('is-playing',audioOn('Solace')&&!audioWaiting);const status=home.querySelector('[data-home-audio-status]');const msg=liveSong==='Solace'?(audioNotice||(audioWaiting?loadingText:'')):'';if(status.textContent!==msg)status.textContent=msg;}

 document.querySelectorAll('[data-audio-play]').forEach(b=>{const x=b.dataset.audioPlay,on=audioOn(x);const state=on?'pause':'play';if(b.dataset.playState!==state){b.dataset.playState=state;b.innerHTML=listenSvg(on);b.setAttribute('aria-label',x+' '+(on?t('pausieren','pause','pause','pausa'):t('abspielen','play','écouter','ascolta')));}});
 document.querySelectorAll('[data-player]').forEach(panel=>{const selected=panel.dataset.player===liveSong;panel.classList.toggle('is-playing',selected&&!audioWaiting&&audioOn(liveSong));const seek=panel.querySelector('[data-seek]');const has=selected&&Number.isFinite(listener.duration)&&listener.duration>0;
 panel.querySelectorAll('[data-jump]').forEach(key=>key.disabled=!has);
 seek.disabled=!has;seek.max=has?Math.floor(listener.duration):1;if(!seek.matches(':active'))seek.value=has?Math.floor(listener.currentTime):0;panel.querySelector('[data-time]').textContent=fmtTime(has?listener.currentTime:0);panel.querySelector('[data-length]').textContent=has?fmtTime(listener.duration):'–:––';
 seek.setAttribute('aria-valuetext',fmtTime(Number(seek.value))+(has?' / '+fmtTime(listener.duration):''));const note=panel.querySelector('[data-audio-message]');const message=selected?(audioNotice||(audioWaiting?loadingText:'')):'';if(note.dataset.note!==message){
   note.dataset.note=message;note.textContent=message;
   if(audioNotice&&selected&&panel.closest('.listen-dialog')){
    const link=document.createElement('a');
    link.href='https://music.apple.com/us/album/'+records[liveSong][0];
    link.target='_blank';link.rel='noopener noreferrer';link.textContent='Apple Music';
    note.append(' ',link);
   }
  }});
}
function playSong(x){
 if(!Object.hasOwn(audioFiles,x))return;
 const attempt=++audioAttempt;
 if(audioOn(x)){listener.pause();audioWaiting=false;audioUI();return;}
 audioNotice='';audioWaiting=true;
 if(liveSong!==x){liveSong=x;listener.src='https://chantallargier.com/music/'+audioFiles[x];}
 if('mediaSession' in navigator&&'MediaMetadata' in window)try{navigator.mediaSession.metadata=new MediaMetadata({title:x,artist:'Chantal Largier',artwork:[{src:'https://chantallargier.com/images/chantallargier.jpeg',type:'image/jpeg'}]});}catch{}
 listener.play().catch(err=>{if(attempt!==audioAttempt||liveSong!==x||err?.name==='AbortError'||listener.error)return;audioWaiting=false;audioNotice=t('Bitte erneut auf Play tippen.','Tap play again.','Relance la lecture.','Tocca di nuovo Play.');audioUI();});
 if((tab==='music'&&(track!==x||chosenRelease!==-1||chosenClip!==-1))||($('miniPlayer')?.querySelector('[data-audio-play]')?.dataset.audioPlay!==x)){chosenRelease=-1;chosenClip=-1;track=x;if(!moodList.some(([label,song])=>moodChoice===label&&song===x))moodChoice='';render();Array.from(root.querySelectorAll('[data-audio-play]')).find(el=>el.dataset.audioPlay===x)?.focus({preventScroll:true});} audioUI();
}
['playing','waiting','pause','ended','timeupdate','loadedmetadata','durationchange','error'].forEach(e=>listener.addEventListener(e,()=>{if(e==='playing')audioNotice='';if(e==='playing'||e==='pause'||e==='ended')audioWaiting=false;if(e==='waiting')audioWaiting=true;if(e==='error'){audioWaiting=false;audioNotice=t('Aufnahme nicht erreichbar.','Recording unavailable.','Enregistrement indisponible.','Registrazione non disponibile.');}audioUI();}));
document.addEventListener('change',e=>{const x=e.target;if(x.matches('[data-seek]')&&x.dataset.seek===liveSong&&Number.isFinite(listener.duration)){listener.currentTime=Number(x.value);audioUI();}});
function openRoom(x) {
 if(!Object.hasOwn(audioFiles,x))return;
 listenDialog.innerHTML=`<button type="button" class="listen-close" data-close-listen>${t('Hörmodus schliessen','Close listening mode','Fermer le mode écoute','Chiudi ascolto')}</button>`+musicRoom(x,true);
 if(!listenDialog.open)listenDialog.showModal();
 audioUI();
}
function pauseFilm(){
 for(const [,player] of ytPlayers)try{player.pauseVideo()}catch{}
}
document.addEventListener('click',e=>{
 const key=e.target.closest('[data-audio-play]');
 if(key){
   const x=key.dataset.audioPlay;
   if(key.classList.contains('salon-quick'))moodChoice='';
   if(!audioOn(x))pauseFilm();
   const home=key.closest('[data-home-audio]')&&!audioOn(x);
   playSong(x);
   if(home)openRoom(x);
   return;
 }
 const entry=e.target.closest('[data-listen]');
 if(entry){openRoom(entry.dataset.listen);return;}
 const skip=e.target.closest('[data-jump]');
 if(skip&&!skip.disabled&&Number.isFinite(listener.duration)){
  listener.currentTime=Math.max(0,Math.min(listener.duration,listener.currentTime+Number(skip.dataset.jump)));
  audioUI();return;
 }
 if(e.target.closest('[data-close-listen]'))listenDialog.close();
});
listenDialog.addEventListener('close',()=>{if(!listenDialog.open)listenDialog.replaceChildren()});
window.matchMedia('(max-width:1100px)').addEventListener?.('change',audioUI);
window.addEventListener('popstate',()=>{document.querySelectorAll('dialog[open]').forEach(modal=>modal.close())});
const titles={
 'Trust the process':['Trust the Process','Be Your Own Light','Love Story','Snowflakes','If Dreams Come True'],
 Growth:['Lightworker','You Are Enough','Forgiveness','Breathe.Pray.Love.'],
 Feel:['Open your heart','Freedom','Feel','Infinity','Miracles','Butterflies','Beautiful heart','The beginning'],
 Timeless:['Boundless','Touched','Hope','Strong Beliefs','Magical Moments']
};
const releases=[
 ['Life','Single · 2026','life-single/6850238935','Music221/v4/c9/25/d7/c925d7c6-2682-1d11-0f93-c9da99d96e7c'],
 ['Awakening','Single · 2026','awakening-single/6799936752','Music211/v4/0c/d5/a2/0cd5a267-2998-fcf8-8d0c-8a240ae687b6'],
 ['Solace','Single · 2025','solace-single/1848973687','Music221/v4/7e/56/f6/7e56f632-729d-2957-1f4c-24ca7b934f37'],
 ['Carol of the Bells','Single · 2024','carol-of-the-bells-single/1784127742','Music221/v4/63/37/dd/6337dd11-928c-d6c6-d095-d1409eda43a1'],
 ['Feel (Cinematic Version)','Single · 2024','feel-cinematic-version-single/1756854923','Music221/v4/4d/fa/af/4dfaaf22-ae1f-9296-5bef-32011b3f1a23'],
 ['Trust the process','EP · 2024','trust-the-process-ep/1753494613','Music211/v4/45/38/01/45380163-a905-0d89-c083-2fa7406a91a7'],
 ['Growth','EP · 2023','growth-ep/1715145943','Music116/v4/8f/2e/04/8f2e04a8-3638-78be-8bef-376c5cba1ee9'],
 ['Feel','Album · 2022','feel/1651288792','Music112/v4/ea/6b/86/ea6b861c-8c36-7ac9-a190-5105442b45f0'],
 ['Timeless','EP · 2022','timeless-ep/1606950624','Music126/v4/e3/3d/bd/e33dbd59-c577-e710-c60e-351bd4f35fc3']
];
const spotifySolace='6dMFisDXPTvNOqGusgAqda';
const clips=[['Carol of the Bells','U9_Kvrkchqw'],['Touched','nUO0wEhMhfw']];
let chosenRelease=-1,releaseSource='apple',chosenClip=-1;
function library(){
 const rel=releases[chosenRelease],clip=clips[chosenClip];
 const spotify=releaseSource==='spotify'&&rel?.[0]==='Solace';
 return `<section class="library-section" aria-labelledby="libraryTitle">
  <h2 id="libraryTitle">${t('Diskografie','Discography','Discographie','Discografia')}</h2>
  <div class="library-grid">${releases.map((item,index)=>`<button class="release-card" type="button" data-act="release" data-val="${index}" aria-pressed="${index===chosenRelease}">
    <img alt="" src="${salonCover(item)}" width="316" height="316" loading="lazy" decoding="async">
    <span><strong>${esc(item[0])}</strong><small>${esc(item[1])}</small></span>
   </button>`).join('')}</div>
  ${rel?`<div class="release-player" id="releasePanel"><button type="button" class="salon-dismiss" data-act="release" data-val="${chosenRelease}" aria-label="${t('Schliessen','Close','Fermer','Chiudi')}"><span aria-hidden="true">×</span></button><h3 tabindex="-1" id="releaseTitle">${esc(rel[0])}</h3><p class="provider-note">${t("Titel und Hörproben über","Tracks and previews via","Titres et extraits sur","Brani e anteprime su")} ${spotify?'Spotify':'Apple Music'}.</p>${releases[chosenRelease]?.[0]==='Solace'?`<nav aria-label="${t('Musikdienst','Music service','Plateforme','Servizio musicale')}"><button class="btn" data-act="releaseSource" data-val="apple" aria-pressed="${!spotify}">Apple Music</button><button class="btn" data-act="releaseSource" data-val="spotify" aria-pressed="${spotify}">Spotify</button></nav>`:''}<iframe title="${esc(rel[0])} · ${spotify?'Spotify':'Apple Music'}" src="${spotify?'https://open.spotify.com/embed/album/'+spotifySolace:'https://embed.music.apple.com/us/album/'+rel[2]}" loading="lazy" allow="autoplay *; encrypted-media *; fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe><nav><a href="https://music.apple.com/us/album/${rel[2]}" target="_blank" rel="noopener">${t("Auf Apple Music öffnen","Open in Apple Music","Ouvrir Apple Music","Apri in Apple Music")}</a>${releases[chosenRelease]?.[0]==='Solace'?`<a href="https://open.spotify.com/album/${spotifySolace}" target="_blank" rel="noopener">${t("Auf Spotify öffnen","Open in Spotify","Ouvrir Spotify","Apri in Spotify")}</a>`:''}</nav></div>`:''}
  <details class="salon-index">
   <summary>${t('Alle Stücke','All tracks','Tous les titres','Tutti i brani')} · 27</summary>
   <div>${releases.map(([name,,slug])=>`<section><a href="https://music.apple.com/us/album/${slug}" target="_blank" rel="noopener noreferrer">${esc(name)} <span aria-hidden="true">↗</span></a>
    ${titles[name]?'<ol>'+titles[name].map(song=>'<li>'+esc(song)+'</li>').join('')+'</ol>':''}
   </section>`).join('')}</div>
  </details>
 </section>
 <section class="library-section salon-films" aria-labelledby="clipTitle">
  <h2 id="clipTitle">${t('Musikvideos','Music videos','Clips vidéo','Video musicali')}</h2>
  <div class="clip-list">${clips.map(([name,id],i)=>`<button type="button" data-act="clip" data-val="${i}" aria-pressed="${chosenClip===i}">
   <img alt="" src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" width="480" height="360" loading="lazy" decoding="async">
   <span>${listenSvg(false)}${name}</span>
  </button>`).join('')}</div>
  ${clip?`<div class="release-player" id="clipPanel" data-wave-panel><button type="button" class="salon-dismiss" data-act="clip" data-val="${chosenClip}" aria-label="${t('Schliessen','Close','Fermer','Chiudi')}"><span aria-hidden="true">×</span></button><h3 id="clipName" tabindex="-1">${clip[0]}</h3><iframe class="pv-video" data-youtube-wave src="${ytUrl(clip[1])}" title="${clip[0]} · Chantal Largier" allow="encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe><nav><a href="https://www.youtube.com/watch?v=${clip[1]}" target="_blank" rel="noopener">${t("Auf YouTube ansehen","Watch on YouTube","Voir sur YouTube","Guarda su YouTube")}</a></nav></div>`:''}
  <nav class="library-links"><a href="https://www.youtube.com/@chantallargier" target="_blank" rel="noopener">${t("Chantals YouTube-Kanal","Chantal’s YouTube channel","La chaîne YouTube de Chantal","Canale YouTube di Chantal")}</a><a href="https://music.apple.com/us/artist/chantal-largier/1606926345" target="_blank" rel="noopener">${t('Apple-Music-Profil','Apple Music profile','Profil Apple Music','Profilo Apple Music')}</a><a href="https://distrokid.com/hyperfollow/chantallargier/solace" target="_blank" rel="noopener">${t('Weitere Musikdienste','More streaming services','Autres services','Altre piattaforme')}</a></nav>
 </section>`;
}
function showLibrary(id,trigger){
 render();
 const heading=$(id);
 const dest=heading||root.querySelector('[data-act="'+trigger[0]+'"][data-val="'+trigger[1]+'"]');
 if(!dest)return;
 dest.focus({preventScroll:true});
 (heading?.closest('.release-player')||dest).scrollIntoView({block:heading?'start':'nearest'});
}
const tabNav=[['home','Start','<path d="M3 11l9-7 9 7v9h-6v-6H9v6H3z"/>'],['klavier','Klavier','<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M7 4v16M12 4v16M17 4v16M6 4v8h2V4m8 0v8h2V4"/>'],['music','Musik','<path d="M9 17V5l11-2v12M9 17c0 1.5-2 3-4 3s-3-.7-3-2 2-3 4-3c1 0 2 .2 3 .7m11-.7c0 1.5-2 3-4 3s-3-.7-3-2 2-3 4-3c1 0 2 .2 3 .7"/>'],['concert','Konzerte','<path d="M3 7h18v4a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4zM14 8v9"/>'],['live','360°','<path d="M13 18c5.1-.2 9-2.6 9-5.8C22 9 17.5 6 12 6S2 9 2 12.2c0 2.4 2.4 4.5 6 5.3M5.5 14.3l3 3.3-3.8 1.8"/><circle cx="12" cy="12" r="2"/>'],['offers','Anfragen','<path d="M4 5h16v11H9l-5 4z"/>']];
function bottomNav(){return `<nav class="bottom-app-nav" aria-label="App Navigation">${tabNav.filter(([k])=>k!=='klavier').map(([k,n,i])=>`<button type="button" data-act="tab" data-val="${k}" ${k===tab?'aria-current="page"':''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${i}</svg><span>${k==='live'?'360°':k==='concert'?t('Konzerte','Concerts','Concerts','Concerti'):Stage.nav[k]}</span></button>`).join('')}</nav>`}
function miniBar(){const x=liveSong||'Solace';const rel=releases.find(r=>r[0]===(x==='Magical Moments'?'Timeless':x));return `<section class="mini-player" id="miniPlayer" aria-label="${t('Aktuelle Wiedergabe','Now playing','En écoute','In riproduzione')}" hidden><button class="mini-info" type="button" data-listen="${esc(x)}"><img src="https://is1-ssl.mzstatic.com/image/thumb/${rel[3]}/artwork.jpg/316x316bf.webp" alt="" width="42" height="42"><span><strong>${esc(x)}</strong><small>Chantal Largier · ${t("Zum Player","Player","Lecteur","Lettore")}</small></span></button><button type="button" class="play-key" data-audio-play="${esc(x)}" aria-label="${esc(x)} abspielen">${listenSvg(audioOn(x))}</button><button type="button" class="mini-expand" data-listen="${esc(x)}" aria-label="${t('Hörmodus öffnen','Open player','Ouvrir le lecteur','Apri lettore')}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m5 15 7-7 7 7"/></svg></button><div class="mini-progress" aria-hidden="true"><i></i></div></section>`}
function motionFor(x){
 const scene=x==='Solace'?'surf':x==='Magical Moments'?'night':'warm';
 return `<div class="scene-motion ${scene}" aria-hidden="true"><i></i><i></i><i></i></div>`;
}
/* One locally synthesised piano tone for each key the visitor plays. */
const pianoState={octave:4,hold:false,notes:true,opinion:'',message:''};
const tones=['C','Cis','D','Dis','E','F','Fis','G','Gis','A','Ais','H','C'];
const naturals=[0,2,4,5,7,9,11,12];
const accidentals={1:1,3:2,6:4,8:5,10:6};
const octLabel=t('Oktave','Octave','Octave','Ottava');
const toneLabel=n=>tones[n]+(pianoState.octave+(n===12?1:0));
function pianoKeys(){
 return tones.map((tone,n)=>{
 const white=naturals.includes(n);
 const pos=(white?naturals.indexOf(n):accidentals[n])*12.5;
 return `<button type="button" class="keytone ${white?'ivory':'ebony'}" style="left:${pos}%" data-note="${n}" aria-label="${toneLabel(n)}"><span aria-hidden="true">${white?tone:''}</span></button>`
 }).join('');
}
function pianoRoom(){
 const ribbons=Array.from({length:29},(_,i)=>`<path d="M-25 ${92+i*3} C150 ${110-i*5} 185 ${110+i*9} 359 ${116-i*2} S548 ${126-i*6} 760 ${32+i*7}" opacity="${.13+.012*i}"/>`).join('');
 return `<section class="keys-room" aria-labelledby="pianoTitle">
 <div class="piano-intro">
 <span class="piano-eyebrow">Chantal Largier</span>
 <h1 id="pianoTitle">${t('Am Klavier','At the piano','Au piano','Al pianoforte')}</h1>
 <p>${t("Spiele mit einem oder mehreren Fingern. Streiche über die Tasten.","Play with one or more fingers. Swipe across the keys.","Joue avec un ou plusieurs doigts. Glisse sur les touches.","Suona con una o più dita. Scorri sui tasti.")}</p>
 </div>
 <div class="piano-console">
 <div class="piano-lid">
 <svg viewBox="0 0 720 200" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1">${ribbons}</svg>
 <div class="piano-name" aria-hidden="true">Chantal <i>Studio</i></div></div>
 <div class="piano-manual${pianoState.notes?'':' hide-labels'}" role="group" aria-label="${t('Klaviatur','Keyboard','Clavier','Tastiera')}">${pianoKeys()}</div>
 <div class="piano-strip">
 <div class="piano-select"><button type="button" aria-label="${t("Eine Oktave tiefer","One octave down","Une octave plus bas","Una ottava in meno")}" data-piano="lower" ${pianoState.octave<=2?'disabled':''}>−</button><output id="octave">${octLabel} ${pianoState.octave}</output><button type="button" aria-label="${t("Eine Oktave höher","One octave up","Une octave plus haut","Una ottava in più")}" data-piano="higher" ${pianoState.octave>=6?'disabled':''}>+</button></div>
 <button type="button" aria-label="${t("Notennamen anzeigen","Show note names","Afficher les notes","Mostra le note")}" aria-pressed="${pianoState.notes}" data-piano="notes">ABC</button>
 <button type="button" aria-label="${t("Haltepedal","Sustain","Pédale","Pedale")}" aria-pressed="${pianoState.hold}" data-piano="hold"><i></i>Pedal</button></div></div>
 <p class="piano-warning" role="status" hidden></p>
<div class="piano-bottom"><div><h2>${t('Chantal live','Chantal live','Chantal en concert','Chantal dal vivo')}</h2><p>${t('Finde deinen Platz im Konzert.','Find your seat at the concert.','Choisis ta place au concert.','Scegli il tuo posto in sala.')}</p></div>
<div class="piano-buttons"><button type="button" class="piano-action" data-piano="ticket">${t('Tickets kaufen','Buy tickets','Billetterie','Acquista biglietti')}</button>
 <button type="button" class="piano-secondary" data-piano="reply">Feedback</button></div></div></section>`
}
let toneContext=null,toneBus=null;
const activeFingers=new Map(),voices=new Set();
function noteOff(key,hard=false){
 const v=activeFingers.get(key);if(!v)return;
 activeFingers.delete(key);
 if(![...activeFingers.values()].some(t=>t.button===v.button))v.button.classList.remove('struck');
 if(!hard&&pianoState.hold){v.pedalled=true;return}
 v.release(hard);
}
function muteKeys(){
 for(const key of activeFingers.keys())noteOff(key,true);
 for(const v of voices)v.release(true);
}
function noteOn(button,id){
 if(!button||activeFingers.get(id)?.button===button)return;
 noteOff(id);
 const warn=root.querySelector('.piano-warning');
 try{
  if(!toneContext){
   const AC=window.AudioContext||window.webkitAudioContext;
   toneContext=new AC({latencyHint:'interactive'});
   const limiter=toneContext.createDynamicsCompressor();limiter.threshold.value=-16;limiter.ratio.value=5;limiter.connect(toneContext.destination);
   toneBus=toneContext.createGain();toneBus.gain.value=.5;toneBus.connect(limiter);
  }
  const ctx=toneContext;
  if(ctx.state!=='running')ctx.resume().catch(()=>{if(warn){warn.hidden=false;warn.textContent='Ton konnte nicht starten. Öffne den Link direkt in Safari oder Chrome.'}});
  if(!listener.paused)listener.pause();
  const now=ctx.currentTime, midi=(pianoState.octave+1)*12+Number(button.dataset.note);
  const hz=440*Math.pow(2,(midi-69)/12);
  const amp=ctx.createGain();amp.connect(toneBus);
  const oscillators=[];const length=Math.min(6,4.35*Math.pow(260/hz,.24));
  while(voices.size>=18)voices.values().next().value.release(true);
  const voice={button,pedalled:false,release(hard){
   if(!voices.delete(voice))return;
   const t=ctx.currentTime,fade=hard?.014:.06;
   amp.gain.setTargetAtTime(0,t,fade);
   oscillators.forEach(o=>{try{o.stop(t+fade*6)}catch{}});
  }};
  const peaks=[[1,0.31,1],[2.001,0.123,.54],[3.004,.068,.36],[4.009,.036,.2],[5.017,.02,.15],[6.03,.011,.085],[1.0015,.08,.86]];
  for(const [multiple,gain,decay] of peaks){
   if(hz*multiple>ctx.sampleRate*.45)continue;
   const node=ctx.createOscillator(),env=ctx.createGain();
   node.frequency.value=hz*multiple;
   env.gain.setValueAtTime(0,now);env.gain.linearRampToValueAtTime(gain,now+.004);
   env.gain.exponentialRampToValueAtTime(gain*.6,now+.048);
   env.gain.exponentialRampToValueAtTime(.00005,now+length*decay);
   node.connect(env);env.connect(amp);node.start(now);node.stop(now+length*decay+.02);
   oscillators.push(node);
  }
  oscillators[0].onended=()=>{amp.disconnect();voices.delete(voice)};
  voices.add(voice);activeFingers.set(id,voice);button.classList.add('struck');
 }catch(e){if(warn){warn.textContent='Ton ist hier nicht verfügbar. Öffne den Link direkt in Safari oder Chrome.';warn.hidden=false}}
}
root.addEventListener('pointerdown',e=>{
 const button=e.target.closest('[data-note]');if(!button||e.button!==0)return;
 e.preventDefault();button.setPointerCapture(e.pointerId);noteOn(button,e.pointerId)
});
root.addEventListener('pointermove',e=>{
 if(!e.target.closest('[data-note]')||!e.target.closest('[data-note]').hasPointerCapture(e.pointerId))return;
 const k=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-note]');
 if(k)noteOn(k,e.pointerId);else noteOff(e.pointerId);
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(event,e=>noteOff(e.pointerId));
window.addEventListener('blur',muteKeys);
document.addEventListener('visibilitychange',()=>{if(document.hidden)muteKeys()});
const keyMap=['a','w','s','e','d','f','t','g','z','h','u','j','k'];
document.addEventListener('keydown',e=>{
 if(tab!=='klavier'||e.ctrlKey||e.altKey||e.metaKey||e.repeat||document.querySelector('dialog[open]'))return;
 const n=keyMap.indexOf(e.key.toLowerCase());if(n>=0)noteOn(root.querySelector('[data-note="'+n+'"]'),e.code);
});
document.addEventListener('keyup',e=>noteOff(e.code));
const replyBox=document.createElement('dialog');replyBox.className='piano-reply';replyBox.setAttribute('aria-labelledby','replyHeading');
replyBox.innerHTML=`<form method="dialog"><button class="dismiss-piano" aria-label="Schliessen">×</button></form>
<h2 id="replyHeading">${t("Wie gefällt dir das Klavier?","How was the piano?","Comment était le piano ?","Come è andata?")}</h2>
<div class="reply-choices">${[t("Gefällt mir","I like it","J’aime","Mi piace"),t("Noch offen","Undecided","Indécis","Non so"),t("Problem","Issue","Problème","Problema")].map(s=>`<button type="button" data-choice="${s}" aria-pressed="false">${s}</button>`).join('')}</div>
<label for="pianoComment">${t("Was möchtest du Sepp sagen?","Your feedback for Sepp","Ton avis pour Sepp","Il tuo parere per Sepp")}</label><textarea rows="3" maxlength="700" id="pianoComment" placeholder="${t("Deine Rückmeldung","Your feedback","Ton avis","Il tuo parere")}"></textarea>
<p>${t("Du wählst beim Teilen selbst, wer dein Feedback erhält. Die App speichert es nur bis zum Neuladen.","You choose who receives your feedback. It is cleared on reload.","Choisis le destinataire. Le texte est effacé au rechargement.","Scegli a chi inviare il parere. Il testo si cancella al ricaricamento.")}</p>
<button type="button" class="piano-action share-opinion" disabled>${t("Feedback teilen","Share feedback","Partager","Condividi")}</button><button type="button" class="piano-secondary copy-opinion" disabled>${t("Kopieren","Copy","Copier","Copia")}</button>
<p role="status" class="reply-status"></p><textarea class="reply-manual" readonly hidden aria-label="Rückmeldung zum Kopieren"></textarea>`;
document.body.append(replyBox);
function enableReply(){
 const empty=!(pianoState.opinion||$('pianoComment').value.trim());
 replyBox.querySelectorAll('.share-opinion,.copy-opinion').forEach(b=>b.disabled=empty);
 replyBox.querySelector('.reply-status').textContent='';replyBox.querySelector('.reply-manual').hidden=true
}
$('pianoComment').addEventListener('input',enableReply);
replyBox.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.choice){
  pianoState.opinion=pianoState.opinion===b.dataset.choice?'':b.dataset.choice;
  replyBox.querySelectorAll('[data-choice]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.choice===pianoState.opinion)));enableReply();return;
 }
 if(!b.matches('.copy-opinion,.share-opinion'))return;
 const text=['Chantal Studio · Feedback',pianoState.opinion,$('pianoComment').value.trim()].filter(Boolean).join('\n');
 const status=replyBox.querySelector('.reply-status');
 if(b.matches('.share-opinion')&&navigator.share){
  try{await navigator.share({text});return}catch(err){if(err.name==='AbortError')return}
 }
 try{await navigator.clipboard.writeText(text);status.textContent='Feedback kopiert. Du kannst es jetzt in eine Nachricht einfügen.'}
 catch{const box=replyBox.querySelector('.reply-manual');box.value=text;box.hidden=false;box.select();status.textContent='Markierten Text kopieren und in eine Nachricht einfügen.'}
});
root.addEventListener('click',e=>{
 const button=e.target.closest('[data-note]');if(button&&e.detail===0){const id=Symbol();noteOn(button,id);setTimeout(()=>noteOff(id),380);return}
 const b=e.target.closest('[data-piano]');if(!b)return;
 const action=b.dataset.piano;
 if(action==='higher'||action==='lower'){
  muteKeys();pianoState.octave=Math.min(6,Math.max(2,pianoState.octave+(action==='higher'?1:-1)));
  $('octave').textContent=octLabel+' '+pianoState.octave;
  root.querySelector('[data-piano="higher"]').disabled=pianoState.octave===6;
  root.querySelector('[data-piano="lower"]').disabled=pianoState.octave===2;
  root.querySelector('.piano-manual').innerHTML=pianoKeys();
 }else if(action==='hold'||action==='notes'){
  pianoState[action]=!pianoState[action];b.setAttribute('aria-pressed',String(pianoState[action]));
  if(action==='notes')root.querySelector('.piano-manual').classList.toggle('hide-labels',!pianoState.notes);
  if(action==='hold'&&!pianoState.hold)for(const v of voices)if(v.pedalled)v.release(false);
 }else if(action==='ticket'){
 switchTab('concert');
 }else if(action==='reply'){muteKeys();enableReply();replyBox.showModal()}
});

function fan(){let b='';if(tab==='klavier')b=pianoRoom();if(tab==='home') b=`<section class="cl-hero" aria-labelledby="home-title">
 <img class="cl-photo" src="https://chantallargier.com/images/chantal_1.jpg" alt="${t('Chantal Largier am Flügel','Chantal Largier at the piano','Chantal Largier au piano','Chantal Largier al pianoforte')}" fetchpriority="high" width="1000" height="667">
 <div class="cl-caption">
 <span>${t('Pianistin & Komponistin','Pianist & composer','Pianiste et compositrice','Pianista e compositrice')}</span>
 <h1 id="home-title">Chantal <em>Largier</em></h1>
 <div class="cl-actions" data-home-audio><button class="cl-play" data-audio-play="Solace" aria-label="Solace">${listenSvg(audioOn("Solace"))}</button><strong>Solace<small>${t('Anhören','Listen','Écouter','Ascolta')}</small></strong>
 <button class="cl-show" data-act="tab" data-val="concert">${Stage.nav.concert} <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" aria-hidden="true"><path d="M2 12h19m-7-7 7 7-7 7"/></svg></button>
 <p role="status" data-home-audio-status></p></div></div></section>
 ${Stage.next()}${Stage.options()}`;
if(tab==='music'){
 const selected=Object.hasOwn(records,track)?track:liveSong||'Solace';
 b=`<div class="salon">
   <div class="salon-opening">
    ${musicRoom(selected)}
    <section class="salon-selection" aria-labelledby="salonChoice">
      <h2 id="salonChoice">${t('Am Klavier','At the piano','Au piano','Al pianoforte')}</h2>
      <ol>${moodList.map(([mood,song],i)=>`<li>
       <button type="button" class="salon-song" data-act="track" data-val="${esc(song)}" aria-pressed="${song===selected}">
         <span aria-hidden="true">0${i+1}</span><strong>${esc(song)}</strong>
       </button>
       <button type="button" class="salon-mood" data-act="mood" data-val="${esc(mood)}" aria-label="${esc(mood)} · ${esc(song)} · ${t('Hörmodus','Player','Écoute','Ascolto')}" aria-pressed="${mood===moodChoice}">${esc(mood)}</button>
       <button type="button" class="salon-quick" data-audio-play="${esc(song)}" aria-label="${esc(song)}">${listenSvg(audioOn(song))}</button>
      </li>`).join('')}</ol>
    </section>
   </div>
   ${library()}
 </div>`;
}
if(!b)b=Stage.page(tab);
return `<div class="fan">${b}</div>${miniBar()}${bottomNav()}`}
function render(top=false){
 Stage.unmount();muteKeys();document.body.classList.add('fanmode');
 document.body.dataset.view=tab;
 for (const link of document.querySelectorAll('[data-to]')){
  if(link.dataset.to===tab)link.setAttribute('aria-current','page');
  else link.removeAttribute('aria-current');
 }
 document.getElementById('pianoShortcut')?.setAttribute('aria-pressed',String(tab==='klavier'));root.innerHTML=fan();
 Stage.connect(tab,switchTab);waves();audioUI();
 if(top){
  window.scrollTo({top:0,behavior:'instant'});
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    root.querySelector('.fan')?.animate?.([{opacity:0.36,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.15,.7,.2,1)'});
 }
}
function switchTab(v,historyEntry=true,enquiryIndex){
 if(v==='studio'){location.assign('/chantal/atelier/');return}
 if(v==='invite'&&!Stage.valid&&historyEntry){location.assign('/chantal/?view=einladung&ref=CHANTAL-GOLD&lang='+Stage.lang);return}
 if(!Object.hasOwn(Stage.nav,v))return;
 if(['klavier','studio','live'].includes(v))listener.pause();
 if(historyEntry&&v!==tab)Stage.go(v);
 if(v==='offers'&&historyEntry)Stage.openEnquiry(enquiryIndex);
 tab=v;render(true)
}
addEventListener('popstate',()=>switchTab(Stage.findView(),false));
document.addEventListener('play',e=>{if(e.target instanceof HTMLVideoElement)listener.pause()},true);
$('fullBtn').onclick=async()=>{if(window.NativeApp){try{NativeApp.toggleFullscreen();$('fullBtn').textContent=$('fullBtn').textContent==='Vollbild'?'Vollbild verlassen':'Vollbild'}catch{alert('Vollbild ist nicht verfügbar.')}return}try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else alert('Vollbild wird von diesem Browser nicht unterstützt.');}catch{alert('Vollbild ist in diesem Browser nicht verfügbar.')}};window.nativeFullState=function(active){$('fullBtn').textContent=active?'Vollbild verlassen':'Vollbild'};document.addEventListener('fullscreenchange',()=>$('fullBtn').textContent=document.fullscreenElement?'Vollbild verlassen':'Vollbild');root.addEventListener('click',async e=>{const el=e.target.closest('[data-act]');if(!el||el.disabled)return;const a=el.dataset.act,v=el.dataset.val;switch(a){
case 'tab':switchTab(v);break;
case 'mood':{const choice=moodList.find(([label])=>label===v);if(!choice)break;moodChoice=choice[0];track=choice[1];chosenRelease=chosenClip=-1;render();
 Array.from(root.querySelectorAll('[data-act=mood]')).find(el=>el.dataset.val===v)?.focus({preventScroll:true});
 if(!audioOn(track))playSong(track);
 openRoom(track);break;}case 'release':{const i=Number(v);if(!Number.isInteger(i)||!releases[i])break;listener.pause();chosenRelease=chosenRelease===i?-1:i;releaseSource='apple';chosenClip=-1;showLibrary('releaseTitle',['release',chosenRelease===-1?i:chosenRelease]);break;}case 'releaseSource':if(releases[chosenRelease]?.[0]==='Solace'&&(v==='apple'||v==='spotify')){releaseSource=v;showLibrary('releaseTitle',['release',chosenRelease])}break;case 'clip':{const i=Number(v);if(!Number.isInteger(i)||!clips[i])break;listener.pause();chosenClip=chosenClip===i?-1:i;chosenRelease=-1;showLibrary('clipName',['clip',i]);break;}case 'track':moodChoice='';if(!Object.hasOwn(records,v))break;
 if(!audioOn(v)){pauseFilm();playSong(v);}
 else if(track!==v||chosenRelease!==-1||chosenClip!==-1){track=v;chosenRelease=chosenClip=-1;render();}
 else listener.pause();Array.from(root.querySelectorAll('[data-act=track]')).find(el=>el.dataset.val===v)?.focus({preventScroll:true});break;}});
/* Private editing still lives in the authenticated atelier. This sheet only previews. */
const studioPanel=document.createElement('dialog');
studioPanel.className='studio-sheet';
studioPanel.setAttribute('aria-labelledby','studioTitle');
const personal=t('Menü','Menu','Menu','Menu');
const closeText=t('Schliessen','Close','Fermer','Chiudi');
studioPanel.innerHTML=`<div class="studio-sheet-art"><div class="studio-mark">Chantal Studio</div><h2 id="studioTitle">${personal}</h2><button class="studio-x" type="button" data-sheet="close" aria-label="${closeText}">×</button></div>
<div class="studio-sheet-content">

<div class="studio-menu"><button type="button" data-sheet="full">${t("Vollbild","Full screen","Plein écran","Schermo intero")}</button>
  <button type="button" data-sheet="invite">${t('Einladung teilen','Share an invitation','Partager une invitation','Condividi invito')}</button>
  <button type="button" data-sheet="feedback">${t('Feedback zur App','App feedback','Avis sur l’application','Feedback sull’app')}</button>
  <button type="button" data-sheet="install">${t('App installieren','Install app','Installer l’application','Installa app')}</button>
  <a href="/chantal/atelier/">${Stage.nav.studio}</a>
</div></div>`;
document.body.append(studioPanel);
studioPanel.addEventListener('click',e=>{if(e.target===studioPanel)studioPanel.close()});
$('site-nav').innerHTML=['music','concert','live','klavier','offers'].map(k=>`<button type="button" data-to="${k}">${Stage.nav[k]}</button>`).join('');
$('site-nav').onclick=e=>{const key=e.target.closest('[data-to]');if(key)switchTab(key.dataset.to)};
$('word-home').onclick=()=>switchTab('home');
$('cs-head').insertAdjacentHTML('beforeend',`<button type="button" id="pianoShortcut" aria-label="${Stage.nav.klavier}" title="${Stage.nav.klavier}"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.3">${tabNav.find(([k])=>k==='klavier')[2]}</svg></button><button type="button" class="for-artist" aria-label="${personal}" aria-haspopup="dialog"><svg width="26" height="22" viewBox="0 0 26 22" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 7h22M2 15h22"/></svg></button>`);
$('pianoShortcut').onclick=()=>switchTab('klavier');
$('cs-head').querySelector('.for-artist').onclick=()=>{
 muteKeys();
 studioPanel.querySelector('[data-sheet=install]').hidden=$('installBtn').hidden;
 const full=studioPanel.querySelector('[data-sheet=full]');
 full.hidden=!document.fullscreenEnabled&&!window.NativeApp;
 full.textContent=document.fullscreenElement?t('Vollbild verlassen','Exit full screen','Quitter le plein écran','Esci da schermo intero'):$('fullBtn').textContent;
 studioPanel.showModal();
};
studioPanel.addEventListener('click',e=>{
 const c=e.target.closest('[data-sheet]')?.dataset.sheet;
 if(!c)return;
 studioPanel.close();
 if(c==='invite')switchTab('invite');
 if(c==='install')$('installBtn').click();if(c==='full')$('fullBtn').click();
 if(c==='feedback'){enableReply();replyBox.showModal()}
});
document.addEventListener('chantal-touched',()=>{
 listener.pause();chosenRelease=-1;chosenClip=clips.findIndex(([title])=>title==='Touched');
 switchTab('music');
 const video=$('clipName');video?.focus({preventScroll:true});$('clipPanel')?.scrollIntoView({block:'center',behavior:'instant'});
});

// Keep controls usable when a remote cover or portrait is unavailable.
root.addEventListener('error',e=>{
 const image=e.target;
 if(image?.tagName!=='IMG'||image.dataset.fallback)return;
 image.dataset.fallback='true';
 image.hidden=false;
 image.classList.add('cs-image-fallback');
 image.src='/chantal/piano-mark.svg';
},true);
render()})();
