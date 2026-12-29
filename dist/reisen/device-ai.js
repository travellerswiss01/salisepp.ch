/* Only enable inference with an already installed local model. */
(async () => {
  const model = globalThis.LanguageModel;
  if (!model || !model.availability) return;
  const options = {
    expectedInputs: [{type: 'text', languages: ['de']}],
    expectedOutputs: [{type: 'text', languages: ['de']}]
  };
  try {
    if (await model.availability(options) !== 'available') return;
  } catch { return; }
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Persönliche Checkliste mit Geräte-KI';
  const output = document.createElement('p');
  output.setAttribute('role','status');
  output.style.whiteSpace = 'pre-line';
  const host = document.querySelector('#ai-help');
  host.append(button,output);
  button.addEventListener('click',async () => {
    const wish = document.querySelector('#wish').value.trim();
    if (!wish) { output.textContent = 'Gib zuerst deinen Reisewunsch ein.'; return; }
    button.disabled = true;
    output.textContent = 'Deine Geräte-KI erstellt eine Checkliste …';
    let session;
    try {
      session = await model.create({...options,initialPrompts:[{role:'system',content:
        'Erstelle eine kurze persönliche Vorbereitungscheckliste für eine Reise. Verwende die tatsächlich genannten Wünsche. Stelle maximal eine Rückfrage. Erfinde keine Preise, Vorschriften, Öffnungszeiten, Flüge, Hotels oder Verbindungen. Gib keine Gesundheits- oder Rechtsberatung. Antworte auf Deutsch.'}]});
      output.textContent = 'Vorschlag deiner Geräte-KI\n'+await session.prompt(wish);
    } catch { output.textContent = 'Die Geräte-KI konnte diese Anfrage nicht verarbeiten. Du kannst deinen Reiseauftrag an ChatGPT übergeben.'; }
    finally { session?.destroy(); button.disabled = false; }
  });
})();
