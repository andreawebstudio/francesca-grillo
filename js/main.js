/* Francesca Grillo Yoga — script del sito */
(function () {
  'use strict';

  /* =====================================================
     CONFIGURAZIONE (modificabile senza toccare il resto)
     ===================================================== */

  // Servizio di invio del form (es. Formspree: "https://formspree.io/f/XXXXXXX").
  // Finché resta vuoto, le richieste vengono inviate tramite WhatsApp o email
  // con il messaggio già compilato: nessuna falsa conferma viene mostrata.
  var FORM_ENDPOINT = '';

  var WHATSAPP_NUMBER = '393339072173';
  var EMAIL = 'franci.grillo@yahoo.it';

  // Viaggi e ritiri. Date nel formato AAAA-MM-GG.
  // Gli eventi conclusi vengono mostrati come "edizione conclusa" e non sono prenotabili.
  // Un evento senza date viene mostrato come "date in arrivo".
  var EVENTI = [
    {
      id: 'maldive',
      nome: 'Maldive',
      sottotitolo: 'Viaggio Yoga e Natura',
      luogo: 'Feridhoo, Atollo di Ari Nord',
      inizio: '2027-02-12',
      fine: '2027-02-19',
      descrizione: 'Un\'occasione per rallentare, riposare e immergersi nella natura e nella propria interiorità, ospiti della Guesthouse Villa Rosa.',
      programma: [
        'Sette notti in pensione completa',
        'Una pratica Yoga quotidiana di circa due ore',
        'Hatha Yoga e Yoga Nidra',
        'Serata dedicata alla biologia marina',
        'Trasferimenti in barca veloce da e per Malé',
        'Assicurazione per cancellazione del viaggio'
      ]
    },
    {
      id: 'lampedusa',
      nome: 'Lampedusa',
      sottotitolo: 'Yoga, mare e natura',
      luogo: 'Sicilia, Italia',
      inizio: '2026-10-18',
      fine: '2026-10-24',
      descrizione: 'Un\'esperienza di pratica e condivisione in piccoli gruppi, tra il mare, la natura mediterranea e il ritmo autentico dell\'isola.'
    },
    {
      id: 'kerala',
      nome: 'Kerala',
      sottotitolo: 'Yoga e Ayurveda',
      luogo: 'India',
      inizio: null,
      fine: null,
      descrizione: 'Una proposta di ritiro orientata all\'immersione nella pratica, alla riduzione degli stimoli esterni e all\'esplorazione interiore, accompagnata dall\'incontro con la tradizione ayurvedica.'
    }
  ];

  // Aula Virtuale: inserire qui le videolezioni quando saranno pubblicate.
  // Esempio: { titolo: 'Yoga Nidra', descrizione: 'Rilassamento guidato', durata: '25 min',
  //            embed: 'https://www.youtube-nocookie.com/embed/ID_VIDEO' }
  // Con l'elenco vuoto resta visibile l'anteprima "in arrivo".
  var VIDEOLEZIONI = [];

  // Testimonianze: inserire SOLO recensioni autentiche e autorizzate.
  // Esempio: { testo: '...', nome: 'Nome C.', contesto: 'Ritiro a Lampedusa' }
  var TESTIMONIANZE = [];

  /* ===================================================== */

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];

  function parseDate(s) { if (!s) return null; var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  var today = new Date(); today.setHours(0, 0, 0, 0);

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- Anno dinamico ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Header: ombra allo scroll ---------- */
  var header = document.querySelector('.site-header');
  function onScrollHeader() { if (header) header.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------- Menu mobile ---------- */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('menu');
  var MOBILE_BP = 1199;
  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > MOBILE_BP && nav.classList.contains('is-open')) setMenu(false);
    });
  }

  /* ---------- Voce di menu attiva ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.main-nav ul a'));
  if ('IntersectionObserver' in window && navLinks.length) {
    var linkById = {};
    navLinks.forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      if (document.getElementById(id)) linkById[id] = a;
    });
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.remove('is-active'); });
        if (linkById[entry.target.id]) linkById[entry.target.id].classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(linkById).forEach(function (id) { navObserver.observe(document.getElementById(id)); });
  }

  /* ---------- Animazioni di comparsa ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealObserver.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    reveals.forEach(function (el) { revealObserver.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Come funziona: percorso luminoso ---------- */
  var line = document.getElementById('journey-line');
  if (line) {
    var steps = line.querySelectorAll('.jl-step');
    var ticking = false;
    var updateLine = function () {
      ticking = false;
      var r = line.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = (vh * 0.78 - r.top) / Math.max(r.height + vh * 0.2, 1);
      p = Math.max(0, Math.min(1, p));
      if (reduceMotion) p = 1;
      line.style.setProperty('--progress', p.toFixed(3));
      var n = steps.length;
      steps.forEach(function (s, i) { s.classList.toggle('is-active', p >= (n > 1 ? i / (n - 1) * 0.92 : 0) && p > 0.02 || reduceMotion); });
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(updateLine); } }, { passive: true });
    window.addEventListener('resize', updateLine);
    updateLine();
  }

  /* ---------- FAQ: tutte chiuse, una aperta alla volta ---------- */
  var faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(function (item) {
    item.open = false;
    item.addEventListener('toggle', function () {
      if (item.open) faqItems.forEach(function (o) { if (o !== item) o.open = false; });
    });
  });

  /* ---------- Testimonianze ---------- */
  var tSection = document.getElementById('testimonianze');
  var tList = document.getElementById('testimonials-list');
  if (tSection && tList && TESTIMONIANZE.length) {
    TESTIMONIANZE.forEach(function (t) {
      var fig = document.createElement('figure');
      fig.className = 'testimonial';
      fig.innerHTML = '<blockquote>«' + escapeHtml(t.testo) + '»</blockquote><figcaption>' +
        escapeHtml(t.nome + (t.contesto ? ' · ' + t.contesto : '')) + '</figcaption>';
      tList.appendChild(fig);
    });
    tSection.hidden = false;
  }

  /* ---------- Aula Virtuale ---------- */
  var stage = document.getElementById('classroom-stage');
  var lessonList = document.getElementById('classroom-list');
  if (stage && lessonList && VIDEOLEZIONI.length) {
    lessonList.innerHTML = '';
    var playLesson = function (v, btn) {
      stage.innerHTML = '<iframe src="' + escapeHtml(v.embed) + '" title="' + escapeHtml(v.titolo) +
        '" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>';
      lessonList.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
      if (btn) btn.setAttribute('aria-pressed', 'true');
    };
    VIDEOLEZIONI.forEach(function (v, i) {
      var li = document.createElement('li');
      li.className = 'lesson';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lesson-play';
      btn.setAttribute('aria-pressed', 'false');
      btn.style.cssText = 'all:unset;display:contents;cursor:pointer';
      btn.innerHTML = '<span class="lesson-thumb t' + ((i % 4) + 1) + '" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6.5v11l9-5.5z"/></svg></span>' +
        '<span class="lesson-text"><span class="lesson-title">' + escapeHtml(v.titolo) + '</span><span class="lesson-meta">' + escapeHtml(v.descrizione || '') + '</span></span>' +
        (v.durata ? '<span class="lesson-badge">' + escapeHtml(v.durata) + '</span>' : '');
      btn.addEventListener('click', function () { playLesson(v, btn); });
      li.appendChild(btn);
      lessonList.appendChild(li);
    });
  }

  /* =====================================================
     VALIDAZIONE E INVIO (form contatti e prenotazioni)
     ===================================================== */
  var loadedAt = Date.now();

  function makeValidator(form) {
    function errorEl(input) { return form.querySelector('#' + input.getAttribute('aria-describedby')); }
    function setError(input, msg) { input.setAttribute('aria-invalid', 'true'); var e = errorEl(input); if (e) e.textContent = msg; }
    function clearError(input) { input.removeAttribute('aria-invalid'); var e = errorEl(input); if (e) e.textContent = ''; }
    Array.prototype.forEach.call(form.querySelectorAll('input, select, textarea'), function (el) {
      el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', function () {
        if (el.getAttribute('aria-invalid') === 'true') clearError(el);
      });
    });
    return {
      clearError: clearError,
      run: function (rules) {
        var ok = true;
        rules.forEach(function (r) {
          if (!r.el) return;
          clearError(r.el);
          var msg = r.check(r.el.type === 'checkbox' ? r.el.checked : r.el.value.trim());
          if (msg) { setError(r.el, msg); ok = false; }
        });
        if (!ok) { var first = form.querySelector('[aria-invalid="true"]'); if (first) first.focus(); }
        return ok;
      }
    };
  }

  var R = {
    nome: function (v) { return v.length < 2 ? 'Inserisci il tuo nome e cognome.' : ''; },
    email: function (v) {
      if (!v) return 'Inserisci il tuo indirizzo email.';
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Controlla l\'indirizzo email: sembra non essere corretto.';
    },
    tel: function (v) { return v && !/^[+()\d\s.\-\/]{6,30}$/.test(v) ? 'Inserisci un numero di telefono valido oppure lascia il campo vuoto.' : ''; },
    scelta: function (v) { return v ? '' : 'Seleziona il percorso che ti interessa.'; },
    messaggio: function (v) { return v.length < 10 ? 'Scrivi un breve messaggio (almeno 10 caratteri).' : ''; },
    partecipanti: function (v) { var n = parseInt(v, 10); return !n || n < 1 || n > 20 ? 'Indica il numero di partecipanti (da 1 a 20).' : ''; },
    privacy: function (v) { return v ? '' : 'Per procedere è necessario prendere visione dell\'informativa privacy.'; }
  };

  function isSpam(form) {
    var hp = form.querySelector('[name="website"]');
    return (hp && hp.value) || Date.now() - loadedAt < 2500;
  }

  function setChannels(box, subject, text) {
    box.querySelector('[data-wa]').href = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);
    box.querySelector('[data-mail]').href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
    box.hidden = false;
  }

  // Invia al servizio configurato; in assenza, mostra i canali WhatsApp / email.
  function deliver(opts) {
    var feedback = opts.feedback, channels = opts.channels, btn = opts.button;
    feedback.textContent = '';
    channels.hidden = true;
    if (!FORM_ENDPOINT) {
      setChannels(channels, opts.subject, opts.text);
      var first = channels.querySelector('[data-wa]');
      if (first) first.focus();
      return;
    }
    var original = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Invio in corso…';
    var data = new FormData(opts.form);
    data.delete('website');
    data.append('_subject', opts.subject);
    fetch(FORM_ENDPOINT, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        opts.form.reset();
        feedback.classList.remove('is-error');
        feedback.textContent = 'Grazie per avermi scritto. Ti ricontatterò appena possibile.';
        feedback.focus();
      })
      .catch(function () {
        feedback.classList.add('is-error');
        feedback.textContent = 'Si è verificato un problema durante l\'invio. Puoi riprovare oppure scrivermi direttamente su WhatsApp o via email.';
        setChannels(channels, opts.subject, opts.text);
        feedback.focus();
      })
      .then(function () { btn.disabled = false; btn.textContent = original; });
  }

  /* ---------- Form contatti ---------- */
  var form = document.getElementById('contact-form');
  var interestSelect = document.getElementById('f-interesse');
  if (form) {
    var cv = makeValidator(form);
    var cChannels = document.getElementById('form-channels');
    cChannels.querySelector('#send-whatsapp').setAttribute('data-wa', '');
    cChannels.querySelector('#send-email').setAttribute('data-mail', '');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var feedback = document.getElementById('form-feedback');
      if (isSpam(form)) { feedback.textContent = 'Non è stato possibile inviare la richiesta. Riprova tra qualche istante.'; return; }
      var ok = cv.run([
        { el: form.elements.nome, check: R.nome },
        { el: form.elements.email, check: R.email },
        { el: form.elements.telefono, check: R.tel },
        { el: form.elements.interesse, check: R.scelta },
        { el: form.elements.messaggio, check: R.messaggio },
        { el: form.elements.privacy, check: R.privacy }
      ]);
      if (!ok) return;
      var f = form.elements;
      var lines = ['Ciao Francesca, ho visitato il tuo sito e vorrei richiedere una consulenza.', '',
        'Nome: ' + f.nome.value.trim(), 'Email: ' + f.email.value.trim()];
      if (f.telefono.value.trim()) lines.push('Telefono: ' + f.telefono.value.trim());
      lines.push('Interesse: ' + f.interesse.value, '', f.messaggio.value.trim());
      deliver({
        form: form, feedback: feedback, channels: cChannels, button: form.querySelector('button[type="submit"]'),
        subject: 'Richiesta di consulenza — ' + f.interesse.value, text: lines.join('\n')
      });
    });
  }

  /* =====================================================
     MODAL CALENDARIO VIAGGI E RITIRI
     ===================================================== */
  var modal = document.getElementById('calendar-modal');
  var opener = document.getElementById('open-calendar');
  if (!modal || !opener) return;

  EVENTI.forEach(function (ev) {
    ev.start = parseDate(ev.inizio);
    ev.end = parseDate(ev.fine);
    ev.stato = !ev.start ? 'tbd' : (ev.end < today ? 'past' : 'future');
  });
  // Prima i prossimi, poi quelli da definire, infine quelli conclusi
  var order = { future: 0, tbd: 1, past: 2 };
  var eventiOrdinati = EVENTI.slice().sort(function (a, b) {
    return order[a.stato] - order[b.stato] || ((a.start || 0) - (b.start || 0));
  });

  var monthEl = document.getElementById('cal-month');
  var daysEl = document.getElementById('cal-days');
  var listEl = document.getElementById('cal-events');
  var detailEl = document.getElementById('cal-detail');
  var firstFuture = eventiOrdinati.filter(function (e) { return e.stato === 'future'; })[0];
  var viewYear, viewMonth, selectedId = null;

  function resetView() {
    var base = firstFuture ? firstFuture.start : today;
    viewYear = base.getFullYear(); viewMonth = base.getMonth();
  }

  function formatRange(ev) {
    if (!ev.start) return 'Date in arrivo';
    var s = ev.start, e = ev.end || ev.start;
    if (s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear()) {
      return s.getDate() + '–' + e.getDate() + ' ' + MESI[s.getMonth()] + ' ' + s.getFullYear();
    }
    return s.getDate() + ' ' + MESI[s.getMonth()] + ' – ' + e.getDate() + ' ' + MESI[e.getMonth()] + ' ' + e.getFullYear();
  }

  function eventOn(date) {
    for (var i = 0; i < EVENTI.length; i++) {
      var ev = EVENTI[i];
      if (ev.start && date >= ev.start && date <= (ev.end || ev.start)) return ev;
    }
    return null;
  }

  function renderMonth() {
    monthEl.textContent = MESI[viewMonth] + ' ' + viewYear;
    daysEl.innerHTML = '';
    var first = new Date(viewYear, viewMonth, 1);
    var offset = (first.getDay() + 6) % 7; // lunedì = 0
    var daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    for (var i = 0; i < offset; i++) {
      var empty = document.createElement('span'); empty.className = 'cal-day is-empty'; daysEl.appendChild(empty);
    }
    for (var d = 1; d <= daysInMonth; d++) {
      var date = new Date(viewYear, viewMonth, d);
      var ev = eventOn(date);
      var cell;
      if (ev) {
        cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'cal-day has-event' + (ev.stato === 'past' ? ' is-past' : '') + (ev.id === selectedId ? ' is-selected' : '');
        cell.setAttribute('aria-label', d + ' ' + MESI[viewMonth] + ': ' + ev.nome + (ev.stato === 'past' ? ' (edizione conclusa)' : ''));
        cell.addEventListener('click', (function (id) { return function () { selectEvent(id, false); }; })(ev.id));
      } else {
        cell = document.createElement('span');
        cell.className = 'cal-day';
      }
      if (date.getTime() === today.getTime()) cell.className += ' is-today';
      cell.textContent = d;
      daysEl.appendChild(cell);
    }
  }

  function renderList() {
    listEl.innerHTML = '';
    eventiOrdinati.forEach(function (ev) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'cal-event-btn';
      b.setAttribute('aria-pressed', String(ev.id === selectedId));
      var when = ev.stato === 'past' ? 'Conclusa · ' + formatRange(ev) : formatRange(ev);
      b.innerHTML = '<span class="cal-event-name">' + escapeHtml(ev.nome) + '</span><span class="cal-event-when">' + escapeHtml(when) + '</span>';
      b.addEventListener('click', function () { selectEvent(ev.id, true); });
      li.appendChild(b);
      listEl.appendChild(li);
    });
  }

  function renderEmpty() {
    detailEl.innerHTML = '<div class="detail-empty"><svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="10" width="34" height="30" rx="4"/><path d="M7 19h34M16 6v8M32 6v8"/></svg>' +
      '<p>Seleziona una data evidenziata nel calendario o un\'esperienza dall\'elenco per scoprire il programma e inviare la tua richiesta.</p></div>';
  }

  function renderDetail(ev) {
    var status = ev.stato === 'future' ? 'Prossima esperienza: ' + formatRange(ev)
      : ev.stato === 'past' ? 'Edizione ' + formatRange(ev) + ' conclusa'
      : 'Date in arrivo';
    var html = '<p class="detail-place">' + escapeHtml(ev.luogo) + '</p>' +
      '<h3>' + escapeHtml(ev.nome) + '<span>' + escapeHtml(ev.sottotitolo) + '</span></h3>' +
      '<p class="detail-status' + (ev.stato === 'past' ? ' is-past' : '') + '">' + escapeHtml(status) + '</p>' +
      '<p>' + escapeHtml(ev.descrizione) + '</p>';
    if (ev.programma && ev.programma.length) {
      html += '<p class="cal-list-title">Programma annunciato</p><ul class="detail-program">' +
        ev.programma.map(function (p) { return '<li>' + escapeHtml(p) + '</li>'; }).join('') + '</ul>';
    }
    if (ev.stato === 'past') {
      html += '<p>Questa edizione si è conclusa. Scrivimi per conoscere le prossime date.</p>' +
        '<a class="btn btn-primary" href="#contatti" data-close data-interest="Viaggi e ritiri">Contattami per le prossime date</a>';
      detailEl.innerHTML = html;
      return;
    }
    var isBooking = ev.stato === 'future';
    var title = isBooking ? 'Richiedi la prenotazione' : 'Richiedi informazioni';
    var note = isBooking
      ? 'Invia la tua richiesta: ti ricontatterò per confermare la disponibilità e condividere tutte le informazioni organizzative.'
      : 'Le date non sono ancora state definite: lasciami i tuoi dati e ti scriverò appena saranno disponibili.';
    html += '<form class="booking" id="booking-form" novalidate>' +
      '<p class="booking-title">' + title + '</p><p class="booking-note">' + note + '</p>' +
      '<div class="field"><label for="b-nome">Nome e cognome <span class="req" aria-hidden="true">*</span></label>' +
      '<input id="b-nome" name="nome" type="text" autocomplete="name" required maxlength="120" aria-describedby="be-nome"><p class="field-error" id="be-nome" aria-live="polite"></p></div>' +
      '<div class="field-row"><div class="field"><label for="b-email">Email <span class="req" aria-hidden="true">*</span></label>' +
      '<input id="b-email" name="email" type="email" autocomplete="email" required maxlength="160" aria-describedby="be-email"><p class="field-error" id="be-email" aria-live="polite"></p></div>' +
      '<div class="field"><label for="b-tel">Telefono <span class="opt">(facoltativo)</span></label>' +
      '<input id="b-tel" name="telefono" type="tel" autocomplete="tel" maxlength="30" aria-describedby="be-tel"><p class="field-error" id="be-tel" aria-live="polite"></p></div></div>' +
      (isBooking ? '<div class="field"><label for="b-num">Partecipanti <span class="req" aria-hidden="true">*</span></label>' +
        '<input id="b-num" name="partecipanti" type="number" min="1" max="20" value="1" inputmode="numeric" aria-describedby="be-num"><p class="field-error" id="be-num" aria-live="polite"></p></div>' : '') +
      '<div class="field"><label for="b-note">Note <span class="opt">(facoltativo)</span></label>' +
      '<textarea id="b-note" name="note" rows="3" maxlength="2000" aria-describedby="be-note"></textarea><p class="field-error" id="be-note" aria-live="polite"></p></div>' +
      '<div class="hp" aria-hidden="true"><label for="b-website">Lascia vuoto questo campo</label><input id="b-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>' +
      '<div class="field field-check"><input id="b-privacy" name="privacy" type="checkbox" required aria-describedby="be-privacy">' +
      '<label for="b-privacy">Ho preso visione dell\'<a href="privacy.html" target="_blank" rel="noopener">informativa sulla privacy</a> <span class="req" aria-hidden="true">*</span></label>' +
      '<p class="field-error" id="be-privacy" aria-live="polite"></p></div>' +
      '<button type="submit" class="btn btn-primary btn-block">' + title + '</button>' +
      '<div class="form-feedback" id="booking-feedback" role="status" aria-live="polite" tabindex="-1"></div>' +
      '<div class="form-channels" id="booking-channels" hidden><p>La tua richiesta è pronta. Scegli come inviarla: si aprirà l\'app con il messaggio già compilato, ti basterà confermare l\'invio.</p>' +
      '<div class="form-channels-btns"><a class="btn btn-primary" data-wa href="#" target="_blank" rel="noopener">Invia con WhatsApp</a>' +
      '<a class="btn btn-secondary" data-mail href="#">Invia via email</a></div></div>' +
      '</form>';
    detailEl.innerHTML = html;

    var bf = document.getElementById('booking-form');
    var bv = makeValidator(bf);
    bf.addEventListener('submit', function (e) {
      e.preventDefault();
      var fb = document.getElementById('booking-feedback');
      if (isSpam(bf)) { fb.textContent = 'Non è stato possibile inviare la richiesta. Riprova tra qualche istante.'; return; }
      var ok = bv.run([
        { el: bf.elements.nome, check: R.nome },
        { el: bf.elements.email, check: R.email },
        { el: bf.elements.telefono, check: R.tel },
        { el: bf.elements.partecipanti, check: R.partecipanti },
        { el: bf.elements.privacy, check: R.privacy }
      ]);
      if (!ok) return;
      var f = bf.elements;
      var intro = isBooking
        ? 'Ciao Francesca, vorrei richiedere la prenotazione per: ' + ev.nome + ' — ' + ev.sottotitolo + ' (' + formatRange(ev) + ').'
        : 'Ciao Francesca, vorrei ricevere informazioni su: ' + ev.nome + ' — ' + ev.sottotitolo + '.';
      var lines = [intro, '', 'Nome: ' + f.nome.value.trim(), 'Email: ' + f.email.value.trim()];
      if (f.telefono.value.trim()) lines.push('Telefono: ' + f.telefono.value.trim());
      if (f.partecipanti) lines.push('Partecipanti: ' + f.partecipanti.value);
      if (f.note.value.trim()) lines.push('', f.note.value.trim());
      deliver({
        form: bf, feedback: fb, channels: document.getElementById('booking-channels'), button: bf.querySelector('button[type="submit"]'),
        subject: (isBooking ? 'Richiesta di prenotazione — ' : 'Richiesta di informazioni — ') + ev.nome, text: lines.join('\n')
      });
    });
  }

  function selectEvent(id, moveCalendar) {
    var ev = EVENTI.filter(function (e) { return e.id === id; })[0];
    if (!ev) return;
    selectedId = id;
    if (moveCalendar && ev.start) { viewYear = ev.start.getFullYear(); viewMonth = ev.start.getMonth(); }
    renderMonth();
    renderList();
    renderDetail(ev);
    if (window.innerWidth <= 820) detailEl.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }

  document.getElementById('cal-prev').addEventListener('click', function () {
    viewMonth--; if (viewMonth < 0) { viewMonth = 11; viewYear--; } renderMonth();
  });
  document.getElementById('cal-next').addEventListener('click', function () {
    viewMonth++; if (viewMonth > 11) { viewMonth = 0; viewYear++; } renderMonth();
  });

  function openModal() {
    resetView();
    selectedId = null;
    renderMonth(); renderList(); renderEmpty();
    if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
    document.body.classList.add('modal-open');
  }
  function closeModal() {
    if (typeof modal.close === 'function') modal.close(); else modal.removeAttribute('open');
  }
  opener.addEventListener('click', openModal);
  modal.addEventListener('close', function () { document.body.classList.remove('modal-open'); opener.focus({ preventScroll: true }); });
  modal.addEventListener('click', function (e) {
    if (e.target === modal) { closeModal(); return; }
    var closer = e.target.closest('[data-close]');
    if (closer) {
      if (closer.hasAttribute('data-interest') && interestSelect) interestSelect.value = closer.getAttribute('data-interest');
      closeModal();
    }
  });
})();
