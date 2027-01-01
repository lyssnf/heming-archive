(function () {
  function install() {
    const wrap = document.querySelector('#duration')?.parentElement;
    if (!wrap || document.querySelector('#duration-exact')) return;
    const input = document.createElement('input');
    input.id = 'duration-exact';
    input.type = 'hidden';
    input.value = '00:15:00';
    const fields = document.createElement('div');
    fields.className = 'duration-boxes';
    fields.innerHTML = '<label class="duration-field"><input id="duration-hours" type="number" min="0" max="99" value="0" aria-label="Hours" /><small>时</small></label><span class="duration-colon">:</span><label class="duration-field"><input id="duration-minutes" type="number" min="0" max="59" value="15" aria-label="Minutes" /><small>分</small></label>';
    const select = wrap.querySelector('#duration');
    select.hidden = true;
    wrap.append(input, fields);
    const sync = () => { const hours = Math.max(0, Number(fields.querySelector('#duration-hours').value) || 0); const minutes = Math.min(59, Math.max(0, Number(fields.querySelector('#duration-minutes').value) || 0)); input.value = `${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:00`; const seconds = hours * 3600 + minutes * 60; let option = select.querySelector('[data-exact-duration]'); if (!option) { option = document.createElement('option'); option.dataset.exactDuration = 'true'; select.append(option); } option.value = String(seconds / 60); option.textContent = input.value; select.value = option.value; };
    fields.querySelectorAll('input').forEach(field => field.addEventListener('input', sync));
    sync();
  }
  if (document.readyState === 'complete') install();
  else window.addEventListener('load', install, { once: true });
})();
