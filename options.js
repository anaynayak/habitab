const els = [...document.querySelectorAll('input[id], select[id], textarea[id]')];

// Rows that depend on another toggle are hidden while it is off.
const syncSubs = () => document.querySelectorAll('[data-needs]').forEach((r) => {
  r.hidden = !document.getElementById(r.dataset.needs).checked;
});

const NANO_STATE = { available: 'Model ready.', downloadable: 'Model not downloaded yet.', downloading: 'Model is downloading.', unavailable: 'This device or Chrome cannot run on-device AI.' };
let nanoUnavailable = false;
// Devices that cannot run the model never see the option.
const syncNano = () => {
  nanoToggle.hidden = nanoUnavailable;
  nanoRow.hidden = nanoUnavailable || !nano.checked;
};
(typeof LanguageModel === 'undefined' ? Promise.resolve('unavailable') : LanguageModel.availability(LANG))
  .then((a) => {
    nanoMsg.textContent = NANO_STATE[a] || a;
    nanoPrep.hidden = a === 'available' || a === 'unavailable';
    nanoUnavailable = a === 'unavailable';
    nano.disabled = nanoUnavailable;
    syncNano();
  })
  .catch(() => { nanoMsg.textContent = NANO_STATE.unavailable; nanoUnavailable = true; nano.disabled = true; syncNano(); });

nanoPrep.addEventListener('click', async () => {
  nanoPrep.disabled = true;
  try {
    await nanoPrepare((p) => (nanoMsg.textContent = `Downloading... ${Math.round(p * 100)}%`));
    nanoMsg.textContent = 'Model ready.';
  } catch (e) { nanoMsg.textContent = String(e.message || e); }
  nanoPrep.disabled = false;
});

shortcuts.addEventListener('click', () => chrome.tabs.create({ url: 'chrome://extensions/shortcuts' }));
version.textContent = chrome.runtime?.getManifest().version || '';

// The strictness select stores a number; snap any other stored value to the nearest option.
const nearest = (v) => [...clusterThreshold.options].map((o) => +o.value).reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
const val = (e) => (e.type === 'checkbox' ? e.checked : e.type === 'number' ? Math.min(+e.max, Math.max(+e.min, +e.value || +e.min)) : e.id === 'clusterThreshold' ? +e.value : e.value);
let timer;

getSettings().then((s) => {
  for (const e of els) e.type === 'checkbox' ? (e.checked = s[e.id]) : (e.value = e.id === 'clusterThreshold' ? nearest(s[e.id]) : s[e.id]);
  syncSubs();
  syncNano();
});

for (const e of els) {
  e.addEventListener('change', async () => {
    syncSubs();
    syncNano();
    await chrome.storage.sync.set({ [e.id]: val(e) });
    status.classList.add('on');
    clearTimeout(timer);
    timer = setTimeout(() => status.classList.remove('on'), 1500);
  });
}
