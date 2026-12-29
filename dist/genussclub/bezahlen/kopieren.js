(() => {
  const button = document.getElementById('copy');
  const iban = document.getElementById('iban');
  const feedback = document.getElementById('feedback');
  if (!navigator.clipboard?.writeText) return;
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(iban.textContent.replace(/\s/g, ''));
      feedback.textContent = 'IBAN kopiert.';
    } catch {
      const selection = window.getSelection();
      if (selection) selection.selectAllChildren(iban);
      feedback.textContent = 'Bitte die IBAN von Hand kopieren.';
    }
  });
})();
