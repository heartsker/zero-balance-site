const visitKey = 'zb_app_return_seen';
let openedInDocument = false;

function alreadyOpened() {
  try {
    return openedInDocument || sessionStorage.getItem(visitKey) === '1';
  } catch {
    return openedInDocument;
  }
}

function openNotice(dialog: HTMLDialogElement, trigger: HTMLButtonElement) {
  if (dialog.open) return;
  dialog.showModal();
  dialog.addEventListener('close', () => {
    requestAnimationFrame(() => {
      if (!dialog.open && trigger.isConnected) trigger.focus({ preventScroll: true });
    });
  }, { once: true });
  openedInDocument = true;
  try {
    sessionStorage.setItem(visitKey, '1');
  } catch {
    // The in-document flag still applies across client-side navigation.
  }
}

function getNotice() {
  return document.querySelector<HTMLDialogElement>('[data-app-return-dialog]');
}

function initializeNotice() {
  const dialog = getNotice();
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const submit = dialog.querySelector<HTMLButtonElement>('[data-app-return-form] button');
  if (submit) submit.disabled = false;
  const banner = document.querySelector<HTMLButtonElement>('[data-app-return-banner]');
  if (banner && !alreadyOpened()) openNotice(dialog, banner);
}

initializeNotice();
document.addEventListener('astro:page-load', initializeNotice);

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const dialog = getNotice();
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const trigger = event.target.closest<HTMLButtonElement>('button[data-app-return-open]');
  if (trigger) openNotice(dialog, trigger);
  if (event.target.closest('button[data-app-return-close]')) dialog.close();
});

document.addEventListener('submit', async (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || !form.hasAttribute('data-app-return-form')) return;

  event.preventDefault();
  const email = form.querySelector<HTMLInputElement>('input[name="email"]')!;
  const button = form.querySelector<HTMLButtonElement>('button')!;
  const status = form.querySelector<HTMLElement>('[role="status"]')!;
  if (button.disabled) return;

  button.disabled = true;
  email.readOnly = true;
  status.textContent = form.dataset.saving ?? '';

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15_000);
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value, lang: form.dataset.lang }),
      signal: controller.signal,
    });
    if (!response.ok || (await response.json()).ok !== true) throw new Error('Signup failed');

    form.reset();
    status.textContent = form.dataset.saved ?? '';
  } catch {
    status.textContent = form.dataset.error ?? '';
  } finally {
    window.clearTimeout(timeout);
    button.disabled = false;
    email.readOnly = false;
  }
});
