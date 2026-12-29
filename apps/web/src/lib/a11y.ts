let timer = 0;

/** Reads a short message aloud in screen readers, through the hidden status line in main.tsx. */
export function announce(text: string) {
  const line = document.getElementById('announcer');
  if (!line) return;
  clearTimeout(timer);
  line.textContent = '';
  // The pause makes a repeated message count as new.
  timer = window.setTimeout(() => {
    line.textContent = text;
    // Clear it later, so old news is not found while browsing the page.
    timer = window.setTimeout(() => { line.textContent = ''; }, 5000);
  }, 80);
}

/** Moves focus after React has drawn the change. Tries each target in order, then the page heading. */
export function focusNext(...targets: (string | (() => HTMLElement | null | undefined))[]) {
  requestAnimationFrame(() => {
    for (const t of [...targets, () => document.querySelector<HTMLElement>('main h1')]) {
      const el = typeof t === 'string' ? document.getElementById(t) : t();
      if (!el) continue;
      if (/^(H[1-6]|P|SECTION|DIV|TH)$/.test(el.tagName) && !el.hasAttribute('tabindex')) el.tabIndex = -1;
      el.focus();
      return;
    }
  });
}

/** Sends focus to the first field with an error, so its message is read out. */
export const focusFirstError = (form: HTMLFormElement) => focusNext(() => form.querySelector<HTMLElement>('[aria-invalid="true"]'));
