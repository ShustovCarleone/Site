(() => {
  const $ = selector => document.querySelector(selector);
  const forms = [...document.querySelectorAll('[data-message-form]')];
  const emailForm = $('[data-email-signin]');
  const status = $('[data-account-status]');
  const google = $('[data-google]');
  const accountCopy = key => window.shughostSiteCopy[document.documentElement.lang]?.[key] || window.shughostSiteCopy.en[key];
  const display = (node, key) => {
    node.dataset.statusKey = key;
    node.textContent = key ? accountCopy(key) : '';
  };
  const flags = { user: null, email: false, google: false, contact: false };
  const mailbox = $('[data-message-list]');
  const threadView = $('[data-message-thread]');
  const inboxStatus = $('[data-messages-status]');
  const replyForm = $('[data-reply-form]');
  const pages = $('[data-message-pages]');
  const back = $('[data-message-back]');
  const inboxLogin = $('[data-messages-login]');
  const savedGuestKeys = new Map();
  const commissionLogin = $('[data-commission-login]');
  const replyNotice = $('[data-reply-notice]');
  const replyNoticeText = $('[data-reply-notice-text]');
  const replyNoticeLink = $('[data-reply-notice-link]');
  const notificationButtons = document.querySelectorAll('[data-reply-notifications]');
  const soundPreference = 'shughost-reply-sound';
  const lastAlertKey = 'shughost-last-reply-alert';
  let replyAudio;
  let notificationsEnabled = readPreference(soundPreference) === 'on';
  let lastAlert;
  let unreadPending;
  let lastMarkedReply;
  let inboxPage = 0;
  let inboxRequest = 0;
  let inboxPending = false;
  let inboxSnapshot;
  let replyId;
  let accountLoadError = false;

  async function api(path, body, key) {
    const upload = body instanceof FormData;
    const options = { signal: AbortSignal.timeout(upload ? 90_000 : 12_000), cache: 'no-store' };
    if (upload) Object.assign(options, { method: 'POST', body });
    else if (body) Object.assign(options, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (key) options.headers = { ...options.headers, 'X-ShuGhost-Message-Key': key };
    const response = await fetch(path, options);
    const result = await response.json();
    if (!response.ok) throw Error(response.status === 429 ? 'rate' : result.error);
    return result;
  }

  const threadId = () => new URLSearchParams(location.hash.split('?')[1]).get('thread');
  const threadLink = id => '#messages?thread=' + encodeURIComponent(id);
  const threadPattern = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;
  const guestPrefix = 'shughost-thread-';
  const returnKey = 'shughost-reply-return';
  const commissionReturnKey = 'shughost-commission-return';

  function readPreference(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function savePreference(key, value) {
    try { localStorage.setItem(key, value); } catch {}
  }

  function prepareSound() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      replyAudio ||= new Audio();
      if (replyAudio.state === 'suspended') void replyAudio.resume().catch(() => {});
    } catch {}
  }

  function playReplySound() {
    if (replyAudio?.state !== 'running') return;
    for (const [index, frequency] of [660, 880].entries()) {
      const start = replyAudio.currentTime + index * 0.11;
      const tone = replyAudio.createOscillator();
      const volume = replyAudio.createGain();
      tone.frequency.value = frequency;
      volume.gain.setValueAtTime(0.001, start);
      volume.gain.exponentialRampToValueAtTime(0.10, start + 0.02);
      volume.gain.exponentialRampToValueAtTime(0.001, start + 0.17);
      tone.connect(volume).connect(replyAudio.destination);
      tone.start(start);
      tone.stop(start + 0.18);
    }
  }

  function updateNotificationButtons() {
    for (const button of notificationButtons) {
      const key = notificationsEnabled ? 'messages.disableNotifications' : 'messages.enableNotifications';
      button.dataset.i18n = key;
      button.textContent = accountCopy(key);
      button.hidden = !flags.user;
    }
  }

  function showReplyNotice(unread) {
    replyNotice.hidden = !unread;
    const message = unread?.count === 1 ? 'messages.unread' : 'messages.unreadNotice';
    if (replyNoticeText.dataset.statusKey !== (unread ? message : '')) display(replyNoticeText, unread ? message : '');
    if (!unread) return;
    const href = threadLink(unread.thread);
    replyNoticeLink.href = unread.count === 1 ? href : '#messages';
    if (!unread.latest || !notificationsEnabled || unread.id === lastAlert || unread.id === readPreference(lastAlertKey)) return;
    const canPlaySound = replyAudio?.state === 'running';
    const canNotify = document.hidden && window.Notification?.permission === 'granted';
    if (!canPlaySound && !canNotify) return;
    lastAlert = unread.id;
    savePreference(lastAlertKey, unread.id);
    playReplySound();
    if (canNotify) {
      try {
        const notice = new Notification('ShuGhost', { body: accountCopy(message), tag: 'shughost-reply', silent: canPlaySound });
        notice.onclick = () => { window.focus(); location.hash = href; notice.close(); };
      } catch { /* The in-page notice also works without system notifications. */ }
    }
  }

  function pollUnread() {
    if (!flags.user) return;
    if (unreadPending) return unreadPending;
    const user = flags.user;
    unreadPending = api('/api/messages/unread').then(({ unread }) => {
      if (flags.user === user) showReplyNotice(unread);
    }).catch(() => {}).finally(() => { unreadPending = undefined; });
    return unreadPending;
  }

  async function markVisibleReplies(thread, reply) {
    if (!reply || reply === lastMarkedReply || document.hidden || threadId() !== thread) return;
    const account = flags.user?.email;
    lastMarkedReply = reply;
    await pollUnread();
    if (document.hidden || threadId() !== thread || flags.user?.email !== account) {
      if (lastMarkedReply === reply) lastMarkedReply = undefined;
      return;
    }
    try {
      await api('/api/messages/read', { thread, reply });
      void pollUnread();
    } catch { if (lastMarkedReply === reply) lastMarkedReply = undefined; }
  }

  function guestThreadKey(id) {
    try { return localStorage.getItem(guestPrefix + id) || savedGuestKeys.get(id); }
    catch { return savedGuestKeys.get(id); }
  }

  function appendGuestThreads() {
    const ids = new Set(savedGuestKeys.keys());
    try {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith(guestPrefix) && threadPattern.test(key.slice(guestPrefix.length))) ids.add(key.slice(guestPrefix.length));
      }
    } catch {}
    for (const [index, id] of [...ids].reverse().entries()) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = threadLink(id);
      link.textContent = `${accountCopy('messages.guest')} ${index + 1}`;
      item.append(link);
      mailbox.append(item);
    }
    return ids.size;
  }

  function messageCard(label, message, time) {
    const card = document.createElement('article');
    const header = document.createElement('h2');
    const stamp = document.createElement('time');
    const content = document.createElement('p');
    header.textContent = label;
    stamp.dateTime = new Date(time).toISOString();
    stamp.textContent = new Intl.DateTimeFormat(document.documentElement.lang, { dateStyle: 'medium', timeStyle: 'short' }).format(time);
    content.textContent = message;
    card.append(header, stamp, content);
    return card;
  }

  function referenceCard(thread) {
    const panel = document.createElement('div');
    const image = document.createElement('img');
    const link = document.createElement('a');
    const url = '/api/messages/reference?id=' + encodeURIComponent(thread.id);
    panel.className = 'message-reference';
    image.src = url;
    image.alt = thread.reference.filename;
    link.href = url + '&download=1';
    link.textContent = `${accountCopy('messages.downloadReference')} (${thread.reference.filename})`;
    panel.append(image, link);
    return panel;
  }

  async function loadInbox(quiet = false) {
    if (!/^#messages(?:\?|$)/.test(location.hash)) { inboxRequest++; inboxPending = false; return; }
    if (quiet && (document.hidden || inboxPending || replyForm.getAttribute('aria-busy') === 'true')) return;
    const request = ++inboxRequest;
    const id = threadId();
    const key = id && guestThreadKey(id);
    inboxLogin.hidden = Boolean(flags.user || key);
    $('[data-message-actions]').hidden = !flags.user && !key;
    back.hidden = !id || (!flags.user && !key);
    if (!quiet) {
      inboxSnapshot = undefined;
      pages.hidden = true;
      replyForm.hidden = true;
      mailbox.replaceChildren();
      threadView.replaceChildren();
      display(inboxStatus, 'forms.loading');
    }
    if (!flags.user && !key) {
      inboxPending = false;
      if (!quiet) display(inboxStatus, !id && appendGuestThreads() ? '' : 'messages.signin');
      return;
    }
    inboxPending = true;
    try {
      const endpoint = id ? '/api/messages/thread?id=' + encodeURIComponent(id) : '/api/messages?page=' + inboxPage;
      const result = await api(endpoint, undefined, key);
      if (request !== inboxRequest) return;
      const snapshot = JSON.stringify(result);
      if (id && result.ownThread) void markVisibleReplies(id, result.replies.at(-1)?.id);
      if (snapshot === inboxSnapshot) return;
      inboxSnapshot = snapshot;
      if (id) {
        const { thread, replies } = result;
        const original = messageCard(thread.email || accountCopy('messages.original'), thread.message, thread.created);
        if (thread.reference) original.append(referenceCard(thread));
        threadView.replaceChildren(original);
        for (const entry of replies) threadView.append(messageCard('ShuGhost', entry.message, entry.created));
        replyForm.hidden = !flags.user?.admin;
      } else {
        const focused = mailbox.contains(document.activeElement) ? document.activeElement.getAttribute('href') : null;
        mailbox.replaceChildren();
        for (const thread of result.threads) {
          const item = document.createElement('li');
          const link = document.createElement('a');
          const title = document.createElement('strong');
          const preview = document.createElement('span');
          link.href = threadLink(thread.id);
          const type = accountCopy(thread.type === 'commission' ? 'messages.commission' : 'messages.original');
          title.textContent = thread.email ? `${thread.email} · ${type}` : type;
          preview.textContent = thread.preview;
          link.append(title, preview);
          if (thread.unread || thread.answered) {
            const answered = document.createElement('small');
            answered.textContent = accountCopy(thread.unread ? 'messages.unread' : 'messages.answered');
            if (thread.unread) link.setAttribute('data-unread', '');
            link.append(answered);
          }
          item.append(link);
          mailbox.append(item);
        }
        pages.hidden = inboxPage === 0 && !result.more;
        $('[data-message-prev]').disabled = inboxPage === 0;
        $('[data-message-next]').disabled = !result.more;
        const guestCount = !flags.user.admin && inboxPage === 0 ? appendGuestThreads() : 0;
        if (focused) [...mailbox.querySelectorAll('a')].find(link => link.getAttribute('href') === focused)?.focus({ preventScroll: true });
        if (!result.threads.length && !guestCount) { display(inboxStatus, 'messages.empty'); return; }
      }
      display(inboxStatus, '');
    } catch (error) {
      if (request !== inboxRequest) return;
      if (error.message === 'missing' || error.message === 'signin') {
        inboxSnapshot = undefined;
        mailbox.replaceChildren();
        threadView.replaceChildren();
        replyForm.hidden = true;
        pages.hidden = true;
        inboxLogin.hidden = false;
        display(inboxStatus, error.message === 'missing' ? 'messages.missing' : 'messages.signin');
      } else if (!quiet) display(inboxStatus, error.message === 'rate' ? 'forms.rate' : 'forms.error');
    } finally {
      if (request === inboxRequest) inboxPending = false;
    }
  }

  function openInbox() {
    inboxPage = 0;
    replyId = undefined;
    replyForm.reset();
    void loadInbox();
  }

  function failure(node, error, invalid = 'forms.invalid') {
    const keys = { rate: 'forms.rate', unavailable: 'forms.unavailable', invalid, expired: 'account.expired', referenceType: 'forms.referenceType', referenceSize: 'forms.referenceSize' };
    display(node, keys[error.message] || 'forms.error');
  }

  async function refreshAccount(keepStatus = false) {
    const previousUser = flags.user?.email;
    try {
      Object.assign(flags, await api('/api/account'));
      accountLoadError = false;
    } catch { accountLoadError = true; }
    if (previousUser !== flags.user?.email) lastMarkedReply = undefined;
    if (!flags.user) {
      showReplyNotice(null);
      for (const link of document.querySelectorAll('[data-thread-link]')) link.hidden = true;
    }
    updateNotificationButtons();
    commissionLogin.hidden = Boolean(flags.user) || !(flags.google || flags.email);
    status.removeAttribute('data-i18n');
    $('[data-account-guest]').hidden = Boolean(flags.user) || !(flags.google || flags.email);
    $('[data-account-user]').hidden = !flags.user;
    $('[data-account-email]').textContent = flags.user?.email || '';
    google.hidden = !flags.google;
    emailForm.hidden = !flags.email;
    if (!keepStatus) display(status, flags.user || flags.google || flags.email ? '' : accountLoadError ? 'forms.error' : 'forms.unavailable');
    for (const form of forms) {
      const note = form.nextElementSibling;
      const commission = form.dataset.messageForm === 'commission';
      if (commission) form.hidden = !flags.user;
      const statusKey = !flags.contact ? 'forms.unavailable' : commission && !flags.user ? 'forms.commissionSignin' : '';
      const email = form.elements.email;
      if (flags.user) email.value = flags.user.email;
      else if (email.readOnly) email.value = '';
      email.readOnly = Boolean(flags.user);
      form.querySelector('[type=submit]').disabled = !flags.contact;
      note.removeAttribute('data-i18n');
      if (statusKey || ['forms.unavailable', 'forms.commissionSignin', '', undefined].includes(note.dataset.statusKey)) {
        display(note, accountLoadError && !flags.contact ? 'forms.error' : statusKey);
      }
    }
    void pollUnread();
    await loadInbox();
  }

  function busy(form, sending) {
    form.querySelector('[type=submit]').disabled = sending;
    form.setAttribute('aria-busy', String(sending));
  }

  document.addEventListener('shughost-language', () => {
    document.querySelectorAll('[data-status-key]').forEach(node => display(node, node.dataset.statusKey));
    void loadInbox();
  });
  document.addEventListener('shughost-page', openInbox);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      void pollUnread();
      void loadInbox(true);
    }
  });
  window.setInterval(() => void loadInbox(true), 5000);
  window.setInterval(pollUnread, 12_000);
  for (const button of notificationButtons) {
    button.addEventListener('click', () => {
      notificationsEnabled = !notificationsEnabled;
      savePreference(soundPreference, notificationsEnabled ? 'on' : 'off');
      updateNotificationButtons();
      if (notificationsEnabled) {
        prepareSound();
        if (window.Notification?.permission === 'default') void Notification.requestPermission().catch(() => {});
        void pollUnread();
      }
    });
  }
  window.addEventListener('click', () => { if (notificationsEnabled) prepareSound(); });
  window.addEventListener('keydown', () => { if (notificationsEnabled) prepareSound(); });
  window.addEventListener('storage', event => {
    if (event.key !== soundPreference) return;
    notificationsEnabled = event.newValue === 'on';
    updateNotificationButtons();
  });
  commissionLogin.addEventListener('click', () => {
    try {
      sessionStorage.removeItem(returnKey);
      sessionStorage.setItem(commissionReturnKey, 'yes');
    } catch {}
  });
  inboxLogin.addEventListener('click', () => {
    const id = threadId();
    try {
      sessionStorage.removeItem(commissionReturnKey);
      if (id && threadPattern.test(id)) sessionStorage.setItem(returnKey, id);
    } catch {}
  });
  $('[data-message-refresh]').addEventListener('click', () => void loadInbox());
  $('[data-message-prev]').addEventListener('click', () => { inboxPage--; void loadInbox(); });
  $('[data-message-next]').addEventListener('click', () => { inboxPage++; void loadInbox(); });
  replyForm.addEventListener('input', () => { replyId = undefined; });
  replyForm.addEventListener('submit', async event => {
    event.preventDefault();
    const id = threadId();
    busy(replyForm, true);
    display(inboxStatus, 'forms.sending');
    try {
      replyId ||= crypto.randomUUID();
      await api('/api/messages/reply', { thread: id, id: replyId, message: replyForm.elements.message.value });
      if (threadId() !== id) return;
      replyForm.reset();
      replyId = undefined;
      await loadInbox();
      if (threadId() === id && !inboxStatus.dataset.statusKey) display(inboxStatus, 'messages.sent');
    } catch (error) {
      if (threadId() === id) failure(inboxStatus, error, 'messages.invalid');
    } finally { busy(replyForm, false); }
  });
  emailForm.addEventListener('submit', async event => {
    event.preventDefault();
    busy(emailForm, true);
    display(status, 'forms.sending');
    try {
      await api('/api/auth/email/start', { email: emailForm.elements.email.value, language: document.documentElement.lang });
      display(status, 'account.emailSent');
    } catch (error) { failure(status, error, 'forms.error'); }
    finally { busy(emailForm, false); }
  });

  for (const [selector, path] of [['[data-logout]', '/api/auth/logout'], ['[data-delete-account]', '/api/account/delete']]) {
    const button = $(selector);
    button.addEventListener('click', async () => {
      if (selector === '[data-delete-account]' && !window.confirm(accountCopy('account.confirmDelete'))) return;
      button.disabled = true;
      try {
        await api(path, {});
        await refreshAccount();
        if (selector === '[data-delete-account]') display(status, 'account.deleted');
      } catch (error) { failure(status, error); }
      finally { button.disabled = false; }
    });
  }

  function setupReferencePicker(drop) {
    const input = drop.querySelector('input[type=file]');
    const pick = drop.querySelector('[data-reference-pick]');
    const selection = drop.querySelector('[data-reference-selection]');
    const preview = drop.querySelector('[data-reference-preview]');
    const name = drop.querySelector('[data-reference-name]');
    const remove = drop.querySelector('[data-reference-remove]');
    const note = drop.querySelector('[data-reference-status]');
    let file, previewUrl;
    let depth = 0;

    function setFile(next) {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      file = next;
      previewUrl = file ? URL.createObjectURL(file) : undefined;
      preview.hidden = true;
      if (previewUrl) preview.src = previewUrl;
      else preview.removeAttribute('src');
      name.textContent = file?.name || '';
      selection.hidden = !file;
      display(note, '');
      drop.dispatchEvent(new Event('input', { bubbles: true }));
    }

    function select(files) {
      if (pick.disabled || !files?.length) return;
      if (files.length !== 1) return display(note, 'forms.referenceOne');
      const [candidate] = files;
      if (candidate.size > 10 * 1024 * 1024) return display(note, 'forms.referenceSize');
      if (!candidate.size || !/\.(png|jpe?g|jfif|gif|webp|bmp|avif)$/i.test(candidate.name)) return display(note, 'forms.referenceType');
      setFile(candidate);
    }

    pick.addEventListener('click', () => input.click());
    input.addEventListener('change', () => { select(input.files); input.value = ''; });
    preview.addEventListener('load', () => { preview.hidden = false; });
    remove.addEventListener('click', () => { setFile(undefined); pick.focus(); });
    drop.addEventListener('dragenter', event => {
      if (!event.dataTransfer?.types.includes('Files')) return;
      event.preventDefault();
      depth++;
      drop.setAttribute('data-dragging', '');
    });
    drop.addEventListener('dragleave', () => {
      depth = Math.max(0, depth - 1);
      if (!depth) drop.removeAttribute('data-dragging');
    });
    drop.addEventListener('dragover', event => {
      if (!event.dataTransfer?.types.includes('Files')) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = pick.disabled ? 'none' : 'copy';
    });
    drop.addEventListener('drop', event => {
      event.preventDefault();
      depth = 0;
      drop.removeAttribute('data-dragging');
      select(event.dataTransfer?.files);
    });
    return {
      file: () => file,
      reset: () => setFile(undefined),
      busy(sending) { pick.disabled = remove.disabled = sending; },
    };
  }

  for (const form of forms) {
    const commission = form.dataset.messageForm === 'commission';
    const picker = commission ? setupReferencePicker(form.querySelector('[data-reference-drop]')) : undefined;
    let id;
    let key;
    const link = form.parentElement.querySelector('[data-thread-link]');
    form.addEventListener('input', () => { id = undefined; key = undefined; });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if ((commission && !flags.user) || form.getAttribute('aria-busy') === 'true') return;
      const note = form.nextElementSibling;
      busy(form, true);
      picker?.busy(true);
      display(note, 'forms.sending');
      try {
        id ||= crypto.randomUUID();
        if (!flags.user) key ||= Array.from(crypto.getRandomValues(new Uint8Array(32)), value => value.toString(16).padStart(2, '0')).join('');
        const fields = new FormData(form);
        fields.delete('reference');
        fields.set('type', form.dataset.messageForm);
        fields.set('id', id);
        if (key) fields.set('guestKey', key);
        const file = picker?.file();
        if (file) fields.set('reference', file);
        const { thread } = await api('/api/contact', file ? fields : Object.fromEntries(fields));
        if (key) {
          savedGuestKeys.set(thread, key);
          try { localStorage.setItem(guestPrefix + thread, key); } catch {}
        }
        link.href = threadLink(thread);
        link.hidden = false;
        form.elements.message.value = '';
        display(note, key ? 'forms.sentGuest' : 'forms.sent');
        id = undefined;
        key = undefined;
        if (file) picker.reset();
      } catch (error) {
        if (commission && error.message === 'signin') {
          flags.user = null;
          link.hidden = true;
          await refreshAccount();
        } else failure(note, error);
      } finally { busy(form, false); picker?.busy(false); }
    });
  }

  const currentUrl = new URL(location.href);
  const authError = currentUrl.searchParams.get('auth');
  const verify = /^#account\?verify=([\w-]{43})$/.exec(currentUrl.hash);
  if (verify || authError) {
    currentUrl.hash = 'account';
    currentUrl.searchParams.delete('auth');
    history.replaceState(null, '', currentUrl);
  }
  void refreshAccount().then(() => {
    resumeAfterSignIn();
    if (authError) display(status, authError === 'failed' ? 'account.failed' : 'forms.unavailable');
    if (!verify) return;
    const button = document.createElement('button');
    button.className = 'pixel-button primary';
    button.type = 'button';
    display(button, 'account.confirmLink');
    status.before(button);
    button.addEventListener('click', async () => {
      button.disabled = true;
      display(status, 'forms.sending');
      try {
        await api('/api/auth/email/verify', { token: verify[1] });
        button.remove();
        await refreshAccount();
        resumeAfterSignIn();
      } catch (error) {
        failure(status, error);
        if (error.message === 'expired') button.remove();
        else button.disabled = false;
      }
    });
  });
  function resumeAfterSignIn() {
    if (!flags.user || location.hash !== '#account') return;
    try {
      const id = sessionStorage.getItem(returnKey);
      const returnToCommission = sessionStorage.getItem(commissionReturnKey) === 'yes';
      sessionStorage.removeItem(returnKey);
      sessionStorage.removeItem(commissionReturnKey);
      if (id && threadPattern.test(id)) location.hash = threadLink(id);
      else if (returnToCommission) location.hash = '#commissions';
    } catch {}
  }
})();
