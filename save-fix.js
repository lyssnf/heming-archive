(function () {
  function renderHistory() {
    const list = document.querySelector('#saved-creations');
    if (!list) return;
    const saved = JSON.parse(localStorage.getItem('heming-creations') || '[]');
    const ordered = [...saved].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || new Date(b.created) - new Date(a.created));
    list.innerHTML = '<p class="saved-label">Saved creations</p>' + (ordered.length ? ordered.map(item => `<div class="saved-creation ${item.pinned ? 'is-pinned' : ''}"><span><strong>${item.pinned ? '★ ' : ''}${item.name}</strong><small>${item.count} sound${item.count === 1 ? '' : 's'}</small></span><span class="saved-actions"><button type="button" data-save-action="pin" data-save-index="${saved.indexOf(item)}" title="${item.pinned ? 'Unpin' : 'Pin'}">${item.pinned ? '★' : '☆'}</button><button type="button" data-save-action="delete" data-save-index="${saved.indexOf(item)}" title="Delete">−</button></span></div>`).join('') : '<p class="saved-empty">No saved creations yet.</p>');
  }
  function install() {
    const form = document.querySelector('#save-form');
    if (!form) return;
    form.addEventListener('submit', () => setTimeout(renderHistory, 40));
    document.addEventListener('click', event => {
      const button = event.target.closest('#save-top');
      if (!button) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const input = document.querySelector('#creation-name');
      const name = input?.value.trim();
      if (!name) return;
      const saved = JSON.parse(localStorage.getItem('heming-creations') || '[]');
      saved.unshift({ name, count: document.querySelectorAll('.layer-row').length, mix: [], created: new Date().toISOString() });
      localStorage.setItem('heming-creations', JSON.stringify(saved.slice(0, 12)));
      input.value = '';
      renderHistory();
    }, true);
    renderHistory();
  }
  if (document.readyState === 'complete') install();
  else window.addEventListener('load', install, { once: true });
})();
document.addEventListener('click', event => {
  const button = event.target.closest('#save-top');
  if (!button) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  const input = document.querySelector('#creation-name');
  const name = input?.value.trim();
  if (!name) return;
  if (typeof window.downloadCreation === 'function') { window.downloadCreation(name); if (input) input.value = ''; return; }
  const saved = JSON.parse(localStorage.getItem('heming-creations') || '[]');
  saved.unshift({ name, count: document.querySelectorAll('.layer-row').length, mix: [], created: new Date().toISOString() });
  localStorage.setItem('heming-creations', JSON.stringify(saved.slice(0, 12)));
  if (input) input.value = '';
  const list = document.querySelector('#saved-creations');
  if (list) {
    list.querySelector('.saved-empty')?.remove();
    const row = document.createElement('div');
    row.className = 'saved-creation';
    row.innerHTML = `<span><strong>${name}</strong><small>${document.querySelectorAll('.layer-row').length} sounds</small></span><span class="saved-actions"><button type="button">☆</button><button type="button">−</button></span>`;
    list.querySelector('.saved-label')?.after(row);
  }
}, true);
