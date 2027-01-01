(() => {
  'use strict';
  const by = id => document.getElementById(id);
  const names = ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
  const labels = ['Jan.','Feb.','März','Apr.','Mai','Juni','Juli','Aug.','Sept.','Okt.','Nov.','Dez.'];
  const months = by('months'), start = by('start'), first = by('first');
  const pages = Array.from(by('panels').children);
  const expiry = Date.parse('2027-05-01T00:00:00+02:00');
  let chosen = 0, order, tabs;
  const swissToday = () => {
    const parts = new Intl.DateTimeFormat('de-CH',{timeZone:'Europe/Zurich',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date());
    const part = key => Number(parts.find(p=>p.type===key).value);
    return Date.UTC(part('year'),part('month')-1,part('day'));
  };
  const lastDay = m => new Date(Date.UTC(2027,m+1,0)).getUTCDate();
  const range = (s,e,m) => s+'.–'+e+'. '+labels[m];
  const arrange = (m,priority) => {
    const sequence = [priority,...pages.map(p=>p.id).filter(k=>k!==priority)];
    let offset=0;
    return sequence.map((id,i)=>{
      const month=m+i, days=lastDay(month);
      const finalDay=Math.min(days,90-offset);
      const item={id,month,days,from:offset+1,to:offset+finalDay,
        weeks:[[1,5],[6,14],[15,21],[22,finalDay]].map(([a,b])=>range(a,b,month))};
      offset+=days;
      return item;
    });
  };

  function show(n,focus=false) {
    chosen=n;
    tabs.forEach((tab,i)=>{
      const active=i===n;
      tab.tabIndex=active?0:-1;
      tab.setAttribute('aria-selected',String(active));
      const page=by(order[i].id);
      page.dataset.current=String(active);
    });
    if (focus) tabs[n].focus({preventScroll:true});
    const last=n===2;
    by('forward').firstChild.textContent=last?'Start besprechen ':'Nächster Monat ';
    by('status').textContent='Monat '+(n+1)+' · '+names[order[n].month]+' · '+by(order[n].id).querySelector('h3').textContent;
  }
  function message() {
    const expired=Date.now()>=expiry;
    const topic=by(order[0].id).dataset.brief;
    const day='1. '+names[order[0].month]+' 2027';
    const line=expired
      ? 'Ist deine Offerte zur Monatsbetreuung noch aktuell? Ich würde gerne '+topic+' beginnen. Können wir den Start und die Konditionen besprechen?'
      : 'Ich würde gerne '+topic+' beginnen. Passt dir der '+day+' als möglicher Start für die Betreuung zu CHF 990 pro Monat? Lass uns kurz die Aufgaben und den Zugang klären.';
    const content=['Hoi Sepp','',line,'','Liebe Grüsse','Monika'].join('\n');
    by('draft').textContent=content;
    by('wa').href='https://wa.me/41762552256?text='+encodeURIComponent(content);
    by('email').href='mailto:sepp@salisepp.ch?subject='+encodeURIComponent('Thurtal Immobilien · Betreuung TH-02')+'&body='+encodeURIComponent(content);
    if(expired){
      by('monthly').textContent='Offerte abgelaufen';
      by('requesttitle').textContent='Aktuelle Konditionen anfragen';
      by('validity').textContent='Am 30. April 2027 abgelaufen';
    }
  }
  function redraw() {
    const m=Number(start.value);
    const expired=Date.now()>=expiry;
    order=arrange(m,first.value);
    const last=order[2], total=order.reduce((sum,o)=>sum+o.days,0);
    const end=last.days+'. '+names[m+2]+' 2027';
    months.replaceChildren();
    tabs=order.map(({id,month,weeks,from,to},i)=>{
      const page=by(id);
      const btn=document.createElement('button');
      btn.type='button';
      btn.id='phase-'+id;
      btn.setAttribute('role','tab');
      btn.setAttribute('aria-controls',id);
      const a=document.createElement('small'), b=document.createElement('strong');
      a.textContent='0'+(i+1)+'  ·  '+names[month];
      b.textContent=page.dataset.topic;
      btn.append(a,b);
      btn.addEventListener('click',()=>show(i));
      months.append(btn);
      page.setAttribute('role','tabpanel');
      page.setAttribute('aria-labelledby',btn.id);
      page.tabIndex=0;
      page.querySelectorAll('li span').forEach((el,k)=>el.textContent=weeks[k]);
      page.querySelector('.when').textContent='Monat '+(i+1)+'  /  '+names[month]+'  /  Tag '+from+'–'+to;
      by('panels').append(page);
      return btn;
    });
    by('calendar').textContent='1. '+names[m]+' bis '+end+' · '+total+' Kalendertage. '+(total<90?'Die Bilanz findet bis Tag '+total+' statt.': 'Die Bilanz findet spätestens an Tag 90 statt.')+' Dafür ist kein vierter Monat nötig.';
    by('help').textContent=expired?'Beispielplan zur abgelaufenen Offerte. Die Monate zeigen die einzelnen Arbeitsschritte.':'Wähle ein erstes Thema und öffne die Monate, um Entwürfe und Termine zu vergleichen.';
    message();
    show(0);
  }
  function validMonths(){
    const today=swissToday(), expired=Date.now()>=expiry;
    const options=[...start.options];
    for(const opt of options)opt.disabled=!expired && Date.UTC(2027,Number(opt.value),1)<today;
    if (!start.selectedOptions.length || start.selectedOptions[0].disabled) start.value=options.find(opt=>!opt.disabled).value;
  }
  pages.forEach(page=>{
    const time=document.createElement('p');time.className='when';
    page.querySelector('.dates').prepend(time);
  });
  months.addEventListener('keydown',e=>{
    const keys={ArrowLeft:(chosen+2)%3,ArrowRight:(chosen+1)%3,Home:0,End:2};
    if(Object.hasOwn(keys,e.key)){e.preventDefault();show(keys[e.key],true)}
  });
  start.addEventListener('change',redraw);
  first.addEventListener('change',redraw);
  by('forward').addEventListener('click',()=>{
    if(chosen===2){
      by('kontakt').scrollIntoView({block:'start'});
      by('wa').focus({preventScroll:true});return;
    }
    show(chosen+1,true);
    months.scrollIntoView({block:'start'});
  });
  by('print').addEventListener('click',()=>window.print());
  validMonths();
  redraw();
  by('settings').hidden=false;
  by('planfoot').hidden=false;
  months.hidden=false;
  window.addEventListener('pageshow',e=>{
    if(e.persisted){const previous=chosen;validMonths();redraw();show(previous)}
  });
})();
