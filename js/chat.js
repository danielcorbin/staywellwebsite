/* Staywell website assistant: chat bubble.
   Talks to /api/chat. Nothing is saved: the conversation lives only in this page's memory. */
(function () {
  'use strict';
  if (window.__staywellChat) return;
  window.__staywellChat = true;

  var PHONE_DISPLAY = '(919) 238-9555';
  var MAX_CHARS = 500;
  var MAX_USER_MESSAGES = 20;

  var T = {
    en: {
      launcher: 'Questions?',
      launcherLabel: 'Open the Staywell chat assistant',
      title: 'Staywell Assistant',
      subtitle: 'Memberships and practice questions only',
      close: 'Close chat',
      noticeLabel: 'Important',
      notice: 'This chat is only for questions about Staywell memberships, services, pricing, and the practice. It cannot give medical information or advice. Please do not share personal health information. In an emergency, call 911.',
      greeting: "Hi, I'm Staywell's virtual assistant. I can answer questions about our memberships, pricing, services, and how to get started. I can't answer medical questions.",
      chips: ["What's included in a membership?", 'How much does it cost?', 'What are Functional Medicine Programs?', 'How do I get started?'],
      placeholder: 'Ask about memberships, pricing, services...',
      send: 'Send',
      inputLabel: 'Your question',
      reminder: 'No medical questions or personal health details, please.',
      footer: 'AI assistant. Answers can contain mistakes. For anything important, text us at ' + PHONE_DISPLAY + '.',
      clear: 'Clear chat',
      you: 'You',
      bot: 'Staywell Assistant',
      thinking: 'Typing...',
      limit: 'To keep this chat available for everyone, please text us at ' + PHONE_DISPLAY + ' or book a free meet and greet at staywellforlife.com/meet.',
      error: "Sorry, the assistant isn't available right now. You can text us at " + PHONE_DISPLAY + ' or book a free meet and greet at staywellforlife.com/meet.'
    },
    es: {
      launcher: '¿Preguntas?',
      launcherLabel: 'Abrir el asistente de chat de Staywell',
      title: 'Asistente de Staywell',
      subtitle: 'Solo preguntas sobre membresías y la práctica',
      close: 'Cerrar el chat',
      noticeLabel: 'Importante',
      notice: 'Este chat es solo para preguntas sobre las membresías, los servicios, los precios y la práctica de Staywell. No puede dar información ni consejos médicos. Por favor no compartas información personal de salud. En una emergencia, llama al 911.',
      greeting: 'Hola, soy el asistente virtual de Staywell. Puedo responder preguntas sobre nuestras membresías, precios, servicios y cómo empezar. No puedo responder preguntas médicas.',
      chips: ['¿Qué incluye una membresía?', '¿Cuánto cuesta?', '¿Qué son los Programas de Medicina Funcional?', '¿Cómo empiezo?'],
      placeholder: 'Pregunta sobre membresías, precios, servicios...',
      send: 'Enviar',
      inputLabel: 'Tu pregunta',
      reminder: 'Por favor, sin preguntas médicas ni datos personales de salud.',
      footer: 'Asistente de IA. Las respuestas pueden contener errores. Para algo importante, envíanos un mensaje de texto al ' + PHONE_DISPLAY + '.',
      clear: 'Borrar chat',
      you: 'Tú',
      bot: 'Asistente de Staywell',
      thinking: 'Escribiendo...',
      limit: 'Para que este chat siga disponible para todos, envíanos un mensaje de texto al ' + PHONE_DISPLAY + ' o reserva una cita de presentación gratis en staywellforlife.com/meet.',
      error: 'Lo siento, el asistente no está disponible en este momento. Puedes enviarnos un mensaje de texto al ' + PHONE_DISPLAY + ' o reservar una cita de presentación gratis en staywellforlife.com/meet.'
    }
  };

  function lang() {
    try {
      var s = window.localStorage.getItem('staywellLang');
      if (s === 'es' || s === 'en') return s;
    } catch (e) {}
    return 'en';
  }

  var history = [];
  var userCount = 0;
  var busy = false;
  var els = {};
  var started = false;

  // ---------- styles ----------
  var css = '' +
    '.swc-launch{position:fixed;right:20px;bottom:20px;z-index:300;display:flex;align-items:center;gap:.55rem;background:#242e22;color:#faf7f1;border:2px solid #b8935f;border-radius:999px;padding:.7rem 1.1rem;font:600 .95rem/1.1 inherit;font-family:inherit;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.22);}' +
    '.swc-launch:hover{background:#3d4a3a;}' +
    '.swc-launch:focus-visible,.swc-btn:focus-visible,.swc-chip:focus-visible,.swc-x:focus-visible,.swc-in:focus-visible,.swc-link:focus-visible{outline:3px solid #b8935f;outline-offset:2px;}' +
    '.swc-launch svg{width:20px;height:20px;flex:none;}' +
    '.swc-panel{position:fixed;right:20px;bottom:20px;z-index:301;width:380px;max-width:calc(100vw - 24px);height:600px;max-height:calc(100vh - 40px);display:none;flex-direction:column;background:#faf7f1;color:#2a2e28;border:2px solid #242e22;border-radius:14px;box-shadow:0 14px 40px rgba(0,0,0,.28);overflow:hidden;font-family:inherit;font-size:15px;line-height:1.45;}' +
    '.swc-panel.swc-open{display:flex;}' +
    '.swc-head{display:flex;align-items:flex-start;justify-content:space-between;gap:.5rem;background:#242e22;color:#faf7f1;padding:.8rem 1rem;}' +
    '.swc-head b{display:block;font-size:1.02rem;}' +
    '.swc-head span{display:block;font-size:.78rem;color:#d8bd8f;}' +
    '.swc-x{background:transparent;border:1px solid #d8bd8f;color:#faf7f1;border-radius:6px;width:34px;height:34px;font-size:1.3rem;line-height:1;cursor:pointer;flex:none;}' +
    '.swc-notice{background:#fff;border-bottom:3px double #b8935f;padding:.65rem 1rem;font-size:.8rem;color:#2a2e28;}' +
    '.swc-notice strong{display:inline-block;text-transform:uppercase;letter-spacing:.06em;font-size:.72rem;border:1.5px solid #242e22;border-radius:4px;padding:0 .35rem;margin-right:.4rem;}' +
    '.swc-log{flex:1;overflow-y:auto;padding:.9rem 1rem;display:flex;flex-direction:column;gap:.7rem;background:#faf7f1;}' +
    '.swc-msg{max-width:88%;padding:.55rem .8rem;border-radius:10px;font-size:.92rem;word-wrap:break-word;overflow-wrap:anywhere;}' +
    '.swc-msg small{display:block;font-size:.68rem;letter-spacing:.06em;text-transform:uppercase;font-weight:700;margin-bottom:.15rem;opacity:.85;}' +
    '.swc-bot{align-self:flex-start;background:#fff;border:1px solid #cfc7b3;}' +
    '.swc-user{align-self:flex-end;background:#3d4a3a;color:#faf7f1;border:1px solid #242e22;}' +
    '.swc-user a{color:#d8bd8f;}' +
    '.swc-msg a,.swc-link{color:#242e22;font-weight:600;text-decoration:underline;}' +
    '.swc-chips{display:flex;flex-wrap:wrap;gap:.4rem;margin-top:.2rem;}' +
    '.swc-chip{background:#fff;border:1.5px solid #242e22;color:#242e22;border-radius:999px;padding:.35rem .7rem;font:inherit;font-size:.82rem;cursor:pointer;}' +
    '.swc-chip:hover{background:#f2ede2;}' +
    '.swc-form{border-top:1px solid #e2dccd;background:#fff;padding:.6rem .8rem .3rem;}' +
    '.swc-row{display:flex;gap:.5rem;}' +
    '.swc-in{flex:1;min-width:0;font:inherit;font-size:.92rem;padding:.55rem .65rem;border:1.5px solid #5c6259;border-radius:8px;background:#fff;color:#2a2e28;resize:none;}' +
    '.swc-btn{background:#242e22;color:#faf7f1;border:2px solid #242e22;border-radius:8px;padding:.5rem .9rem;font:inherit;font-weight:600;font-size:.9rem;cursor:pointer;}' +
    '.swc-btn:disabled{opacity:.55;cursor:not-allowed;}' +
    '.swc-remind{font-size:.74rem;color:#5c6259;margin:.35rem 0 0;}' +
    '.swc-foot{padding:.3rem .9rem .6rem;background:#fff;font-size:.7rem;color:#5c6259;display:flex;justify-content:space-between;gap:.6rem;align-items:flex-start;}' +
    '.swc-linkbtn{background:none;border:none;padding:0;font:inherit;font-size:.7rem;color:#242e22;text-decoration:underline;cursor:pointer;white-space:nowrap;}' +
    '@media(max-width:520px){.swc-panel{right:0;bottom:0;width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;border-radius:0;border-width:0;}.swc-launch{right:12px;bottom:12px;}}' +
    // On phones the button is a round icon, so it does not cover the text beside it. Its label stays for screen readers.
    '@media(max-width:600px){.swc-launch{width:52px;height:52px;padding:0;justify-content:center;}.swc-launch span{display:none;}}' +
    '@media print{.swc-launch,.swc-panel{display:none!important;}}';

  function el(tag, cls, attrs) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  // ---------- safe text rendering ----------
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function render(text) {
    var h = esc(text);
    h = h.replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)])/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
    h = h.replace(/(^|[\s(])((?:www\.)?staywellforlife\.com(?:\/[^\s<]*[^\s<.,;:!?)])?)/g, function (m, pre, url) {
      return pre + '<a href="https://' + url.replace(/^www\./, 'www.') + '" target="_blank" rel="noopener noreferrer">' + url + '</a>';
    });
    h = h.replace(/\(919\)\s?238-9555/g, '<a href="sms:+19192389555">(919) 238-9555</a>');
    h = h.replace(/^\s*[-*]\s+/gm, '• ').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    return h.replace(/\n/g, '<br>');
  }

  // ---------- build UI ----------
  function build() {
    var style = el('style'); style.textContent = css; document.head.appendChild(style);

    els.launch = el('button', 'swc-launch', { type: 'button', 'aria-haspopup': 'dialog' });
    els.launch.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg><span></span>';

    els.panel = el('div', 'swc-panel', { role: 'dialog', 'aria-modal': 'false' });
    els.head = el('div', 'swc-head');
    var hl = el('div'); els.title = el('b'); els.sub = el('span'); hl.appendChild(els.title); hl.appendChild(els.sub);
    els.x = el('button', 'swc-x', { type: 'button' }); els.x.innerHTML = '&times;';
    els.head.appendChild(hl); els.head.appendChild(els.x);

    els.notice = el('div', 'swc-notice', { role: 'note' });
    els.log = el('div', 'swc-log', { role: 'log', 'aria-live': 'polite' });

    els.form = el('form', 'swc-form');
    els.row = el('div', 'swc-row');
    els.in = el('textarea', 'swc-in', { rows: '1', maxlength: String(MAX_CHARS), autocomplete: 'off' });
    els.send = el('button', 'swc-btn', { type: 'submit' });
    els.row.appendChild(els.in); els.row.appendChild(els.send);
    els.remind = el('p', 'swc-remind');
    els.form.appendChild(els.row); els.form.appendChild(els.remind);

    els.foot = el('div', 'swc-foot');
    els.footText = el('span'); els.clear = el('button', 'swc-linkbtn', { type: 'button' });
    els.foot.appendChild(els.footText); els.foot.appendChild(els.clear);

    [els.head, els.notice, els.log, els.form, els.foot].forEach(function (n) { els.panel.appendChild(n); });
    document.body.appendChild(els.launch);
    document.body.appendChild(els.panel);

    els.launch.addEventListener('click', open);
    els.x.addEventListener('click', close);
    els.clear.addEventListener('click', reset);
    els.form.addEventListener('submit', function (e) { e.preventDefault(); submit(els.in.value); });
    els.in.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(els.in.value); }
    });
    els.panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

    applyLang();
    document.addEventListener('staywell:langchange', applyLang);
    positionLauncher();
    setInterval(positionLauncher, 1000);
  }

  // Keep the bubble clear of the cookie banner.
  function positionLauncher() {
    var cb = document.querySelector('.cookie-banner');
    var off = 20;
    if (cb) {
      var cs = window.getComputedStyle(cb);
      var r = cb.getBoundingClientRect();
      if (cs.display !== 'none' && cs.visibility !== 'hidden' && r.height > 0) off = Math.round(r.height) + 14;
    }
    els.launch.style.bottom = off + 'px';
  }

  function applyLang() {
    var t = T[lang()];
    els.launch.querySelector('span').textContent = t.launcher;
    els.launch.setAttribute('aria-label', t.launcherLabel);
    els.panel.setAttribute('aria-label', t.title);
    els.title.textContent = t.title; els.sub.textContent = t.subtitle;
    els.x.setAttribute('aria-label', t.close);
    els.notice.innerHTML = '<strong>' + esc(t.noticeLabel) + '</strong>' + esc(t.notice);
    els.in.setAttribute('placeholder', t.placeholder); els.in.setAttribute('aria-label', t.inputLabel);
    els.send.textContent = t.send; els.remind.textContent = t.reminder;
    els.footText.textContent = t.footer; els.clear.textContent = t.clear;
    document.documentElement.getAttribute('lang');
  }

  function addMsg(who, text) {
    var t = T[lang()];
    var m = el('div', 'swc-msg ' + (who === 'user' ? 'swc-user' : 'swc-bot'));
    var s = el('small'); s.textContent = who === 'user' ? t.you : t.bot;
    var b = el('div'); b.innerHTML = render(text);
    m.appendChild(s); m.appendChild(b);
    els.log.appendChild(m);
    els.log.scrollTop = els.log.scrollHeight;
    return m;
  }

  function start() {
    var t = T[lang()];
    els.log.innerHTML = '';
    addMsg('bot', t.greeting);
    var chips = el('div', 'swc-chips');
    t.chips.forEach(function (c) {
      var b = el('button', 'swc-chip', { type: 'button' }); b.textContent = c;
      b.addEventListener('click', function () { submit(c); });
      chips.appendChild(b);
    });
    els.log.appendChild(chips);
    els.chips = chips;
    started = true;
  }

  function open() {
    applyLang();
    if (!started) start();
    els.panel.classList.add('swc-open');
    els.launch.style.display = 'none';
    els.in.focus();
  }
  function close() {
    els.panel.classList.remove('swc-open');
    applyLang();
    els.launch.style.display = 'flex';
    els.launch.focus();
  }
  function reset() {
    history = []; userCount = 0; busy = false; els.send.disabled = false;
    start(); els.in.focus();
  }

  function submit(raw) {
    var text = String(raw || '').trim().slice(0, MAX_CHARS);
    if (!text || busy) return;
    var t = T[lang()];
    if (els.chips) { els.chips.remove(); els.chips = null; }
    addMsg('user', text);
    els.in.value = '';
    if (userCount >= MAX_USER_MESSAGES) { addMsg('bot', t.limit); return; }
    userCount++;
    history.push({ role: 'user', content: text });
    busy = true; els.send.disabled = true;
    var wait = addMsg('bot', t.thinking);

    var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 30000);
    fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: history.slice(-10), lang: lang() }),
      signal: ctl ? ctl.signal : undefined
    }).then(function (r) {
      return r.json().catch(function () { return {}; });
    }).then(function (d) {
      var reply = d && typeof d.reply === 'string' && d.reply ? d.reply : t.error;
      wait.querySelector('div').innerHTML = render(reply);
      history.push({ role: 'assistant', content: reply });
    }).catch(function () {
      wait.querySelector('div').innerHTML = render(t.error);
      history.pop(); userCount = Math.max(0, userCount - 1);
    }).then(function () {
      clearTimeout(timer);
      busy = false; els.send.disabled = false;
      els.log.scrollTop = els.log.scrollHeight;
      if (els.panel.classList.contains('swc-open')) els.in.focus();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
