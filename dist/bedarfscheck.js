(() => {
  'use strict';

  const topics = {
  "kunden": {
    "title": "Mehr passende Kundenanfragen",
    "question": "Wo wünschen Sie sich Unterstützung?",
    "choices": [
      "Erste Kontakte gewinnen",
      "Passende Anfragen erkennen",
      "Interessenten nachfassen",
      "Noch offen"
    ]
  },
  "buero": {
    "title": "Weniger Büroarbeit",
    "question": "Welche Aufgabe kostet Sie am meisten Zeit?",
    "choices": [
      "Daten übertragen",
      "Offerten nachfassen",
      "Dokumente erstellen",
      "Wiederkehrende Fragen beantworten",
      "Etwas anderes"
    ]
  },
  "termine": {
    "title": "Buchungen vereinfachen",
    "question": "Welcher Schritt braucht zu viel Zeit?",
    "choices": [
      "Freie Termine finden",
      "Buchungen bestätigen",
      "Umbuchungen koordinieren",
      "An Termine erinnern",
      "Noch offen"
    ]
  },
  "angebot": {
    "title": "Mein Angebot besser zeigen",
    "question": "Was möchten Ihre Kunden vorab sehen?",
    "choices": [
      "Produkte",
      "Räume oder Standorte",
      "Referenzprojekte",
      "Preise und Leistungen",
      "Noch offen"
    ]
  },
  "anderes": {
    "title": "Etwas anderes",
    "question": "Was würden Sie gerne vereinfachen?",
    "choices": []
  }
};
  const frequencies = [
  "Täglich",
  "Mehrmals pro Woche",
  "Seltener",
  "Noch offen"
];
  const channels = [
  "E-Mail",
  "Teams-Gespräch",
  "Treffen bei Salisepp"
];
  const projectFields = [
  {
    "key": "result",
    "label": "Woran würden Sie merken, dass sich das Projekt lohnt?",
    "limit": 200,
    "hint": "Zum Beispiel zwei Stunden pro Woche sparen"
  },
  {
    "key": "audience",
    "label": "Welche Kundschaft oder welchen Standort möchten Sie erreichen?",
    "limit": 160
  },
  {
    "key": "volume",
    "label": "Wie viele Anfragen oder Vorgänge betrifft das ungefähr pro Monat?",
    "choices": [
      "1–10",
      "11–50",
      "51–200",
      "Über 200",
      "Noch offen"
    ]
  },
  {
    "key": "budget",
    "label": "Welchen Budgetrahmen planen Sie?",
    "choices": [
      "Unter CHF 1’000",
      "CHF 1’000–3’000",
      "CHF 3’000–10’000",
      "Über CHF 10’000",
      "Noch offen"
    ]
  },
  {
    "key": "payer",
    "label": "Wer trägt die Projektkosten?",
    "choices": [
      "Mein Unternehmen",
      "Gemeinsam mit einem Partner",
      "Ein anderer Auftraggeber",
      "Noch zu klären"
    ]
  },
  {
    "key": "location",
    "label": "An welchem Ort hat Ihre Firma ihren Sitz?",
    "limit": 100
  }
];
  const mailbox = 'sepp@salisepp.ch';
  const endpoint = 'https://salisepp-projektanfrage.biottoslaedeli.chatgpt.site/api/anfragen';
  const receiptKey = 'salisepp.bedarfscheck.receipt.v1';
  const acquisitionQuestions = {
    'Erste Kontakte gewinnen': {
      label: 'Woher kommen Ihre besten Anfragen heute?', note: 'Bisherige Anfragequelle',
      choices: ['Empfehlungen', 'Website', 'Persönliche Kontakte', 'Andere Wege', 'Noch offen']
    },
    'Passende Anfragen erkennen': {
      label: 'Welche Information fehlt Ihnen bei neuen Anfragen am häufigsten?', note: 'Fehlende Angabe',
      choices: ['Das konkrete Anliegen', 'Preisrahmen', 'Gewünschter Termin', 'Etwas anderes', 'Noch offen']
    },
    'Interessenten nachfassen': {
      label: 'Wie behalten Sie offene Anfragen heute im Blick?', note: 'Bisheriger Überblick',
      choices: ['Im Postfach', 'In einer Liste', 'In einem CRM', 'Anders', 'Noch offen']
    }
  };
  const presentationQuestion = {
    label: 'Wie zeigen Sie das heute?', note: 'Bisherige Präsentation',
    choices: ['Auf der Website', 'Vor Ort', 'Per Nachricht oder PDF', 'Anders', 'Noch offen']
  };
  const frequencyQuestions = {
    buero: 'Wie oft fällt diese Aufgabe an?',
    termine: 'Wie häufig kommt dieser Buchungsschritt vor?',
    anderes: 'Wie oft beschäftigt Sie das?'
  };
  const examples = {
    'Produkte': {label:'Ein Produkt im Rundgang von Biottos Lädeli entdecken', href:'/360/biottos/?lang=de&geschenkplakat=0#station-4'},
    'Räume oder Standorte': {label:'Rundgänge und Preise für Immobilien ansehen', href:'/#immobilien-angebote'}
  };
  const goal = projectFields.find(spec => spec.key === 'result');
  // The intake API already includes extra in its validated, 500-character CRM
  // note. Reserve enough space when a customer adds both a choice and free text.
  const contextReserve = Math.max(...[...Object.values(acquisitionQuestions), presentationQuestion]
    .map(q => q.note.length + Math.max(...q.choices.map(answer => answer.length)) + 4));

  function contextQuestion(state) {
    if (state.topic === 'kunden') return acquisitionQuestions[state.detail];
    if (state.topic === 'angebot' && state.detail && state.detail !== 'Noch offen') return presentationQuestion;
  }

  function node(tag, text, className) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (className) el.className = className;
    return el;
  }

  function button(text, className, action) {
    const el = node('button', text, className);
    el.type = 'button';
    el.addEventListener('click', action);
    return el;
  }

  function radioGroup(label, name, choices, current, onChange, compact = false) {
    const group = node('fieldset');
    group.append(node('legend', label));
    const options = node('div', '', compact ? 'options compact' : 'options');
    for (const value of choices) {
      const option = node('label', '', 'option');
      const input = node('input');
      Object.assign(input, {name, type: 'radio', value, required: true, checked: current === value});
      input.addEventListener('change', () => onChange(value));
      option.append(input, node('span', value));
      options.append(option);
    }
    group.append(options);
    return group;
  }

  function field(label, key, state, {type = 'text', limit, autocomplete, hint, required = true}) {
    const wrapper = node('label', '', 'field');
    const input = node(type === 'textarea' ? 'textarea' : 'input');
    if (type !== 'textarea') input.type = type;
    Object.assign(input, {name: key, value: state[key] || '', maxLength: limit, required});
    if (autocomplete) input.autocomplete = autocomplete;
    if (hint) input.placeholder = hint;
    input.addEventListener('input', () => { state[key] = input.value; input.setCustomValidity(''); });
    wrapper.append(node('span', label), input);
    return wrapper;
  }

  function projectField(spec, state) {
    if (!spec.choices) return field(spec.label, spec.key, state, {...spec, required:false});
    const wrapper = node('label', '', 'field');
    const select = node('select');
    select.name = spec.key;
    select.add(new Option('Bitte wählen (freiwillig)', ''));
    for (const choice of spec.choices) select.add(new Option(choice, choice));
    select.value = state[spec.key] || '';
    select.addEventListener('change', () => { state[spec.key] = select.value; });
    wrapper.append(node('span', spec.label), select);
    return wrapper;
  }

  // Keep only an opaque reference and a fingerprint on this device. A retry of an
  // unchanged form reuses the reference even if the previous response was lost.
  async function referenceFor(values, previous) {
    const bytes = new TextEncoder().encode(JSON.stringify(values));
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    const fingerprint = Array.from(digest, n => n.toString(16).padStart(2, '0')).join('');
    let saved = previous;
    if (!saved) {
      try { saved = JSON.parse(sessionStorage.getItem(receiptKey)); } catch { /* Optional storage. */ }
    }
    if (saved?.fingerprint === fingerprint && saved.expires > Date.now()) return saved;
    const ref = {id: crypto.randomUUID(), fingerprint, expires: Date.now() + 3600000};
    try { sessionStorage.setItem(receiptKey, JSON.stringify(ref)); } catch { /* In-memory fallback. */ }
    return ref;
  }

  class Bedarfscheck extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      this.draft = {topic: '', detail: '', context: '', frequency: '', extra: '', channel: '', name: '', company: '', email: ''};
      this.project = {};
      this.busy = false;
      this.root = this.attachShadow({mode: 'open'});
      const styles = document.createElement('link');
      Object.assign(styles, {rel: 'stylesheet', href: '/bedarfscheck.css?v=4'});
      this.body = node('div', '', 'panel');
      this.root.append(styles, this.body);
      const requestedTopic = new URLSearchParams(location.search).get('anliegen');
      if (this.hasAttribute('einstieg-im-hero') && location.hash === '#bedarfscheck' && Object.hasOwn(topics, requestedTopic)) {
        this.draft.topic = requestedTopic;
        this.details(false);
      } else {
        this.chooseTopic(false);
      }
    }

    screen(step, title, focus = true) {
      const heading = node('h2', title);
      heading.tabIndex = -1;
      if (step === 1 && this.hasAttribute('einstieg-im-hero')) heading.className = 'sr-only';
      this.body.replaceChildren();
      if (step) this.body.append(node('p', `Schritt ${step} von 3`, 'progress'));
      this.body.append(heading);
      if (focus) heading.focus({preventScroll: true});
      if (focus && this.getBoundingClientRect().top < 0) this.scrollIntoView({block: 'start'});
    }

    chooseTopic(focus = true) {
      this.screen(1, 'Was möchten Sie verbessern?', focus);
      const options = node('div', '', 'options');
      for (const [key, topic] of Object.entries(topics)) {
        options.append(button(topic.title, 'topic', () => {
          if (this.draft.topic !== key) {
            Object.assign(this.draft, {topic: key, detail: '', context: '', frequency: '', extra: ''});
            delete this.project.result;
          }
          this.details();
        }));
      }
      this.body.append(options);
    }

    details(focus = true) {
      const state = this.draft;
      const topic = topics[state.topic];
      this.screen(2, topic.question, focus);
      const form = node('form');
      const followUp = node('div', '', 'fields');
      const refresh = () => {
        followUp.replaceChildren();
        const q = contextQuestion(state);
        if (q) {
          followUp.append(radioGroup(q.label, 'context', q.choices, state.context, v => { state.context = v; }, true));
        } else if (frequencyQuestions[state.topic]) {
          followUp.append(radioGroup(frequencyQuestions[state.topic], 'frequency', frequencies, state.frequency, v => { state.frequency = v; }, true));
        }
        const example = state.topic === 'angebot' && examples[state.detail];
        if (example) {
          const link = node('a', example.label + ' (neuer Tab)');
          Object.assign(link, {href: example.href, target:'_blank', rel:'noopener noreferrer'});
          followUp.append(link);
        }
        followUp.hidden = !followUp.childElementCount;
        followUp.className = followUp.hidden ? '' : 'fields';
      };
      if (topic.choices.length) {
        const group = radioGroup('Schwerpunkt', 'detail', topic.choices, state.detail, v => {
          state.detail = v;
          state.context = '';
          refresh();
        });
        group.querySelector('legend').className = 'sr-only';
        form.append(group);
      } else {
        form.append(field('Ihr Anliegen in einem Satz', 'extra', state, {type: 'textarea', limit: 500}));
      }
      refresh();
      form.append(followUp, field(goal.label + ' (freiwillig)', goal.key, this.project, {...goal, required:false}));
      const actions = node('div', '', 'actions');
      const next = node('button', 'Weiter', 'primary');
      next.type = 'submit';
      actions.append(button('Zurück', 'back', () => this.chooseTopic()), next);
      form.append(actions);
      form.addEventListener('submit', event => {
        event.preventDefault();
        if (!topic.choices.length && !state.extra.trim()) {
          const input = form.elements.extra;
          input.setCustomValidity('Bitte beschreiben Sie Ihr Anliegen in einem Satz.');
          input.reportValidity();
          return;
        }
        this.contact();
      });
      this.body.append(form);
    }

    contact() {
      const state = this.draft;
      this.screen(3, 'Wie darf ich mich bei Ihnen melden?');
      const form = node('form');
      form.append(radioGroup('Gewünschte Rückmeldung', 'channel', channels, state.channel, v => { state.channel = v; }, true));
      const fields = node('div', '', 'fields');
      fields.append(field('Ihr Name', 'name', state, {limit: 100, autocomplete: 'name'}),
        field('Firma', 'company', state, {limit: 140, autocomplete: 'organization'}),
        field('E-Mail-Adresse', 'email', state, {type: 'email', limit: 254, autocomplete: 'email'}));
      form.append(fields);
      const more = node('details');
      const project = node('div', '', 'fields');
      for (const spec of projectFields) {
        if (spec.key !== goal.key) project.append(projectField(spec, this.project));
      }
      if (state.topic !== 'anderes') project.append(field('Möchten Sie mir noch etwas mitgeben?', 'extra', state, {
        type:'textarea', limit:['kunden','angebot'].includes(state.topic) ? 500 - contextReserve : 500, required:false
      }));
      more.append(node('summary', 'Budget und weitere Angaben (freiwillig)'), project);
      more.open = projectFields.some(spec => spec.key !== goal.key && this.project[spec.key]) || (state.topic !== 'anderes' && Boolean(state.extra));
      form.append(more);
      const review = node('p', [topics[state.topic].title, state.detail, state.context, state.frequency, this.project.result].filter(Boolean).join(' · '), 'recap');
      const privacy = node('p', 'Ich nutze Ihre Angaben, um Ihre Anfrage in Close zu bearbeiten und Sie dazu zu kontaktieren. ', 'privacy');
      const privacyLink = node('a', 'Datenschutz');
      Object.assign(privacyLink, {href: 'https://www.salisepp.ch/datenschutz.html', target: '_blank', rel: 'noopener noreferrer'});
      privacy.append(privacyLink);
      const trap = node('input');
      Object.assign(trap, {name: '_honey', type: 'text', tabIndex: -1, autocomplete: 'off', hidden: true});
      const status = node('p', '', 'status');
      status.setAttribute('role', 'status');
      const actions = node('div', '', 'actions');
      const submit = node('button', 'Anfrage absenden', 'primary');
      submit.type = 'submit';
      actions.append(button('Zurück', 'back', () => this.details()), submit);
      form.append(review, privacy, trap, actions, status);
      form.addEventListener('submit', async event => {
        event.preventDefault();
        if (this.busy || trap.value) return;
        for (const input of fields.querySelectorAll('input')) {
          if (!input.value.trim()) { input.setCustomValidity('Bitte füllen Sie dieses Feld aus.'); input.reportValidity(); return; }
        }
        this.busy = true;
        form.setAttribute('aria-busy', 'true');
        const controls = Array.from(form.elements);
        controls.forEach(control => { control.disabled = true; });
        status.textContent = 'Ihre Anfrage wird übermittelt …';
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 25000);
        try {
          const q = contextQuestion(state);
          const extra = [q && state.context && q.note + ': ' + state.context, state.extra.trim()].filter(Boolean).join('\n\n');
          const data = {company: state.company.trim(), name: state.name.trim(), email: state.email.trim(),
            topic: state.topic, detail: state.detail, frequency: state.frequency || 'Noch offen', channel: state.channel, extra};
          const project = Object.fromEntries(projectFields.map(({key}) => [key, this.project[key]?.trim()]).filter(([,value]) => value));
          if (Object.keys(project).length) data.project = project;
          this.receipt = await referenceFor(data, this.receipt);
          const response = await fetch(endpoint, {method: 'POST', credentials: 'omit',
            headers: {'Content-Type':'application/json', Accept:'application/json'}, signal:controller.signal,
            body:JSON.stringify({id:this.receipt.id,...data})});
          const result = await response.json();
          if (!response.ok || result.status !== 'received' || result.id !== this.receipt.id) throw new Error('Unconfirmed');
          this.screen(0, 'Danke für Ihre Anfrage.');
          const confirmation = {'E-Mail':'Ich schaue mir Ihr Anliegen persönlich an und melde mich per E-Mail.', 'Teams-Gespräch':'Ich melde mich per E-Mail, um einen Teams-Termin mit Ihnen zu vereinbaren.', 'Treffen bei Salisepp':'Ich melde mich per E-Mail, um einen Besuch bei mir zu vereinbaren.'};
          this.body.append(node('p', confirmation[state.channel]));
          this.body.append(node('p', `Ihre Referenz: ${this.receipt.id}`, 'reference'));
        } catch {
          status.textContent = 'Die Übermittlung wurde nicht bestätigt. Bitte versuchen Sie es erneut oder schreiben Sie mir an ' + mailbox + '.';
        } finally {
          clearTimeout(timeout);
          controls.forEach(control => { control.disabled = false; });
          form.removeAttribute('aria-busy');
          this.busy = false;
        }
      });
      this.body.append(form);
    }
  }
  if (!customElements.get('salisepp-bedarf')) customElements.define('salisepp-bedarf', Bedarfscheck);
})();
