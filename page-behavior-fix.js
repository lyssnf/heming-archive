(function () {
  // Restore the original in-app navigation behavior so changing screens does not stop preview.
  try {
    if (typeof showScreenWithPause === 'function') window.showScreen = showScreenWithPause;
  } catch (error) {}

  const removeSavePanel = () => document.querySelector('#save-creation-panel')?.remove();

  const updateDurationLabels = () => {
    const chinese = document.documentElement.lang.toLowerCase().startsWith('zh');
    const labels = document.querySelectorAll('.duration-field small');
    if (labels[0]) labels[0].textContent = chinese ? '时' : 'HRS';
    if (labels[1]) labels[1].textContent = chinese ? '分' : 'MIN';
  };

  document.addEventListener('click', event => {
    const link = event.target.closest('.about-copy a, .about-context a');
    if (!link) return;
    event.preventDefault();
    window.open(link.href, '_blank', 'noopener,noreferrer');
  }, true);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', removeSavePanel, { once: true });
  } else {
    removeSavePanel();
  }
  new MutationObserver(removeSavePanel).observe(document.body, { childList: true });
  new MutationObserver(updateDurationLabels).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', updateDurationLabels, { once: true });
  else updateDurationLabels();
})();
