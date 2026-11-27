export const views=[
 {key:'kueche',title:'Eiche und Quarz',ref:'DEMO-K01',caption:'Material ansehen',x:48,y:53,description:'Warme Eiche trifft auf eine helle, ruhige Arbeitsplatte. In einer echten Tour würden hier Modellname, Ausführung und bestätigte Verfügbarkeit stehen.'},
 {key:'material',title:'Front in Nussbaum',ref:'DEMO-M02',caption:'Oberfläche ansehen',x:63,y:45,description:'Eine dunklere Front zeigt, wie sich Farbe und Maserung im Raum verändern. Im Livebetrieb kann die Auswahl in die Beratungsanfrage übernommen werden.'},
 {key:'bad',title:'Badmöbel mit Naturstein',ref:'DEMO-B03',caption:'Badmöbel ansehen',x:54,y:50,description:'Eine helle Steinoberfläche und gebürstetes Metall. Die Modellreferenz bleibt beim Wechsel von der Ausstellung zur Beratung erhalten.'}
];
export const draft = view=>'Guten Tag. Ich interessiere mich für «'+view.title+'» (Referenz '+view.ref+'). Könnten wir einen Beratungstermin vereinbaren?';
export const simulate=(state,action)=>action==='showroom_opened'?{...state,opened:true}:action==='material_selected'&&state.opened?{...state,selected:true}:action==='consultation_opened'&&state.selected?{...state,consulted:true}:action==='demo_completed'&&state.consulted?{...state,completed:true}:state;
