// Run with the account owner's Sites and Close connections. No customer field
// selects a tool, a destination, an assignee, executable code or an email action.
async function syncBedarfschecks(tools, siteId, reference) {
  const origin = 'https://salisepp-projektanfrage.biottoslaedeli.chatgpt.site';
  function unwrap(response) {
    if (!response || response.isError) throw Error('Verbindung meldet einen Fehler.');
    let value = response.structuredContent;
    if (value == null) {
      const entries = (response.content || []).filter(e => e.type === 'text').map(e => {
        try { return JSON.parse(e.text); } catch { return e.text; }
      });
      value = entries.length === 1 ? entries[0] : entries;
    }
    if (value?.error || value?.isError || value?.status === 'ERROR') throw Error('Anbieterfehler: ' + (value.error_code || value.status || 'unbekannt'));
    return value;
  }
  function identifiers(value, prefix) {
    return [...new Set((JSON.stringify(value) || '').match(new RegExp('\\b' + prefix + '_[A-Za-z0-9]+\\b','g')) || [])];
  }
  function oneId(value, prefix) {
    const matches = identifiers(value,prefix);
    if (matches.length !== 1) throw Error('Keine eindeutige '+prefix+'-Zuordnung nach der Anbieterantwort.');
    return matches[0];
  }
  function textValues(value) {
    if (typeof value === 'string') return [value];
    if (!value || typeof value !== 'object') return [];
    return Object.values(value).flatMap(textValues);
  }
  const queueInfo = unwrap(await tools.mcp__codex_apps__sites_read_database_overview({project_id:siteId,binding_name:'DB'}));
  if (!queueInfo.tables.includes('crm_writer') || !queueInfo.tables.includes('pending_inquiries')) throw Error('Falsche Eingangsdatenbank.');
  if (!reference) {
    const peek = unwrap(await tools.mcp__codex_apps__sites_read_database_table_rows({project_id:siteId,binding_name:'DB',table_name:'pending_inquiries',limit:1}));
    if (!peek.rows.length) return {processed:[],pending:false};
  }
  const config = unwrap(await tools.mcp__codex_apps__sites_read_database_table_rows({project_id:siteId,binding_name:'DB',table_name:'crm_writer',limit:1}));
  const writer = config.rows[0]?.writer_key;
  if (typeof writer !== 'string' || !/^[a-f0-9]{64}$/.test(writer)) throw Error('Privater Schreibzugang fehlt.');
  // Program text is constant. Only stdin carries the short-lived job lease
  // and the owner credential. The HTTP client never follows redirects.
  const python = `import json,getpass,urllib.request as rq,urllib.error as er
v=json.loads(getpass.getpass('Ready: '))
class NoRedirect(rq.HTTPRedirectHandler):
 def redirect_request(self,*args,**kwargs): return None
assert v['op'] in ('pending','claim','checkpoint','complete')
req=rq.Request('${origin}/internal/close/'+v['op'],data=json.dumps(v['data']).encode(),headers={'Content-Type':'application/json','X-Salisepp-Writer':v['key'],'User-Agent':'Salisepp-CRM/1.0'})
try:
 with rq.build_opener(NoRedirect()).open(req,timeout=25) as r: v=json.load(r)
except er.HTTPError as ex:
 try: v=json.load(ex)
 except ValueError: v={'error':'http_'+str(ex.code)}
print(json.dumps(v,ensure_ascii=True))`;
  const quote = value => "'" + value.replaceAll("'", "'\\''") + "'";
  async function ledger(op,data) {
    let run = await tools.exec_command({cmd:'python3 -c '+quote(python),tty:true,yield_time_ms:1000,max_output_tokens:5000});
    if (!run.session_id || !run.output.includes('Ready:')) throw Error('Geschützter HTTP-Client nicht bereit.');
    const id = run.session_id;
    run = await tools.write_stdin({session_id:id,chars:JSON.stringify({op,data,key:writer})+'\n',yield_time_ms:1000,max_output_tokens:5000});
    let output = run.output;
    while(run.exit_code == null){run=await tools.write_stdin({session_id:id,chars:'',yield_time_ms:1000,max_output_tokens:5000});output+=run.output;}
    if (run.exit_code !== 0) throw Error('Private Eingangsschnittstelle nicht erreichbar.');
    const value = JSON.parse(output.trim().split('\n').pop());
    if (value.error) throw Error('Eingangsschnittstelle: '+value.error);
    return value;
  }
  const org=unwrap(await tools.mcp__codex_apps__close_org_info({}));
  if (org.current_organization.name.toLowerCase()!=='salisepp.ch') throw Error('Unerwartete Close-Organisation.');
  const user=org.current_user.id;
  const fetchObject=async id=>unwrap(await tools.mcp__codex_apps__close_fetch_objects({object_ids:[id]}));
  async function activities(lead) {
    const notes=[];let cursor;
    do {
      const page=unwrap(await tools.mcp__codex_apps__close_activity_search({lead_ids:[lead],activity_types:['activity.note'],cursor}));
      notes.push(...(page.results || []));cursor=page.next_cursor;
    } while(cursor);
    return notes;
  }
  async function tasks(lead) {
    const items=[];let cursor;
    do {
      const page=unwrap(await tools.mcp__codex_apps__close_find_tasks({lead_id:lead,cursor}));
      items.push(...(page.results || []));cursor=page.next_cursor;
    } while(cursor);
    return items;
  }
  async function matchContact(filter) {
    const matches=unwrap(await tools.mcp__codex_apps__close_find_contacts(filter));
    const contacts=matches.preview || matches.results || [];
    if(matches.next_cursor || matches.count>1 || contacts.length>1)throw Error('Kontaktdaten sind mehreren Einträgen in Close zugeordnet.');
    if(matches.count && !contacts[0]?.id)throw Error('Kontaktsuche unvollständig.');
    return contacts[0]?.id;
  }
  async function process(id) {
    const claim=await ledger('claim',{id});
    if (claim.state==='complete') return {id,status:'already_complete',ids:claim.ids};
    if (claim.state==='busy') return {id,status:'busy'};
    if (claim.state!=='claimed') throw Error('Anfrage kann nicht reserviert werden.');
    const f=claim.request, ids=claim.ids;
    async function checkpoint(key,value) {
      const saved=await ledger('checkpoint',{id,lease:claim.lease,ids:{[key]:value}});
      if(saved.state!=='saved')throw Error('Transaktion unterbrochen.');
      ids[key]=value;
    }
    if (!ids.contact_id) {
      const emailMatch=f.email ? await matchContact({email:f.email}) : null;
      const phoneMatch=f.phone ? await matchContact({phone:f.phone}) : null;
      if(emailMatch && phoneMatch && emailMatch!==phoneMatch)throw Error('E-Mail und Telefonnummer gehören zu unterschiedlichen Kontakten.');
      const contactId=emailMatch || phoneMatch;
      if(contactId){
        const contact=await fetchObject(contactId);
        const addresses=contact.objects?.[0]?.emails || [];
        if(f.email && !emailMatch && addresses.length)throw Error('Telefonnummer gehört zu einem Kontakt mit abweichender E-Mail-Adresse.');
        const lead=oneId(contact,'lead');
        if(ids.lead_id && ids.lead_id!==lead)throw Error('Widersprüchliche Kontaktzuordnung.');
        await checkpoint('lead_id',lead);await checkpoint('contact_id',contactId);
      }
    }
    if (!ids.lead_id) {
      const marker=(f.kind?'Salisepp Website-Anfrage | ':'Salisepp Bedarfscheck | ')+id;
      const found=unwrap(await tools.mcp__codex_apps__close_lead_search({name:f.company}));
      const exact=(found.results?.results || []).filter(x=>x.lead_id && x.label?.trim().toLowerCase()===f.company.toLowerCase());
      let recovered;
      for(const row of exact){const entry=await fetchObject(row.lead_id);if(textValues(entry).some(x=>x.includes(marker))){recovered=row.lead_id;break;}}
      if(!recovered && exact.length) throw Error('Gleichnamige Firma ohne eindeutigen Kontakt. Bitte Zuordnung prüfen.');
      const lead=recovered || oneId(unwrap(await tools.mcp__codex_apps__close_create_lead({name:f.company,description:marker})),'lead');
      await checkpoint('lead_id',lead);
    }
    if (!ids.contact_id) {
      const details={lead_id:ids.lead_id,name:f.name};
      if(f.email)details.emails=[{email:f.email,type:'office'}];
      if(f.phone)details.phones=[{phone:f.phone,type:'direct'}];
      const contact=unwrap(await tools.mcp__codex_apps__close_create_contact(details));
      await checkpoint('contact_id',oneId(contact,'cont'));
    }
    if (!ids.note_id) {
      const notes=await activities(ids.lead_id);
      let prior;
      for(const note of notes){
        if(textValues(note).some(t=>t.includes(id)) || textValues(await fetchObject(note.activity_id)).some(t=>t.includes(id))){if(prior)throw Error('Doppelte Notiz vorhanden.');prior=note.activity_id;}
      }
      const note=prior || oneId(unwrap(await tools.mcp__codex_apps__close_create_note({lead_id:ids.lead_id,contact_id:ids.contact_id,title:f.noteTitle,note:f.summary})),'acti');
      await checkpoint('note_id',note);
    }
    if (!ids.task_id) {
      const existing=(await tasks(ids.lead_id)).filter(task=>task.text.includes(id));
      if(existing.length>1)throw Error('Doppelte Aufgabe vorhanden.');
      const task=existing[0]?.id || oneId(unwrap(await tools.mcp__codex_apps__close_create_task({lead_id:ids.lead_id,contact_id:ids.contact_id,assigned_to:user,text:f.task,send_notification:!f.test})),'task');
      await checkpoint('task_id',task);
    }
    const [note,ownTasks,ownNotes]=await Promise.all([fetchObject(ids.note_id),tasks(ids.lead_id),activities(ids.lead_id)]);
    const strings=textValues(note);
    const foundNote=ownNotes.some(n=>n.activity_id===ids.note_id);
    const matching=ownTasks.filter(t=>t.text.includes(id));
    const contactDetails=[f.email,f.phone].filter(Boolean);
    if(!foundNote || !strings.some(v=>v.includes(id)) || !contactDetails.length || !contactDetails.every(detail=>strings.some(v=>v.includes(detail))) || matching.length!==1 || matching[0].id!==ids.task_id || matching[0].assigned_to!==user || matching[0].text!==f.task)throw Error('Close-Rückleseprüfung noch offen.');
    const done=await ledger('complete',{id,lease:claim.lease});
    if(done.state!=='complete')throw Error('Abschluss konnte nicht gespeichert werden.');
    return {id,status:'verified',ids};
  }
  const list=reference?[reference]:(await ledger('pending',{})).ids;
  const processed=[];
  for(const id of list){try{processed.push(await process(id));}catch(e){processed.push({id,status:'needs_review',error:e.message});}}
  return {processed};
}
