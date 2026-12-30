/* "Request my CV" dialog.

   The button never opens the CV. It asks who the visitor is and sends that to
   the "CV request" Google Form in Vikram's own account, which emails him.
   He then shares the CV himself, or ignores the request.

   If this script fails to load, the buttons fall back to a prefilled email. */
(function () {
  if (window.VBCvRequest) return;
  window.VBCvRequest = true;

  var FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSd7ze5nZAipyq_Jq5Qp3XSGrH0vz197L93pA9-5J9ruwTEuyw/formResponse';
  var FIELDS = { name: 1334458255, email: 479437972, company: 1132708750, type: 185746204, message: 1729232670, source: 359658872 };
  var MAIL = 'vikram.bhadoria1995@gmail.com';

  var css = [
    '.cvr{border:0;padding:0;margin:auto;width:min(480px,calc(100vw - 32px));max-height:calc(100dvh - 32px);overflow:auto;background:var(--color-bg);color:var(--color-text);border-radius:var(--radius-lg);box-shadow:var(--shadow-lg);font-family:var(--font-body)}',
    '.cvr::backdrop{background:color-mix(in srgb,var(--color-neutral-900) 55%,transparent)}',
    '.cvr form,.cvr .cvr-done{display:grid;gap:16px;padding:28px}',
    '.cvr h2{font-size:26px;line-height:1.2;margin:0}',
    '.cvr p{font-size:15px;line-height:1.5;margin:0}',
    '.cvr .cvr-note{font-size:13px;color:color-mix(in srgb,var(--color-text) 72%,transparent)}',
    '.cvr label.cvr-f{display:grid;gap:6px;font-size:14px;font-weight:600}',
    '.cvr .cvr-f span{font-weight:400;color:color-mix(in srgb,var(--color-text) 72%,transparent)}',
    '.cvr .cvr-f input,.cvr .cvr-f textarea{font:400 16px/1.4 var(--font-body);color:inherit;background:var(--color-neutral-100);border:1px solid color-mix(in srgb,var(--color-text) 45%,transparent);border-radius:var(--radius-sm);padding:10px 12px;width:100%;box-sizing:border-box}',
    '.cvr .cvr-f textarea{min-height:76px;resize:vertical}',
    '.cvr :is(input,textarea,button):focus-visible{outline:2px solid var(--color-accent-700);outline-offset:2px}',
    '.cvr fieldset{border:0;padding:0;margin:0;display:grid;grid-template-columns:1fr 1fr;gap:8px}',
    '.cvr legend{font-size:14px;font-weight:600;padding:0;margin-bottom:6px}',
    '.cvr .cvr-opt{display:flex;gap:8px;align-items:center;font-size:15px;padding:10px 12px;border:1px solid color-mix(in srgb,var(--color-text) 45%,transparent);border-radius:var(--radius-sm);cursor:pointer}',
    '.cvr .cvr-opt:has(:checked){border-color:var(--color-accent-700);background:var(--color-accent-100)}',
    '.cvr .cvr-opt input{accent-color:var(--color-accent-700);margin:0}',
    '.cvr .cvr-row{display:flex;gap:12px;justify-content:flex-end;flex-wrap:wrap}',
    '.cvr .cvr-err{color:#8f1d14;font-weight:600}',
    '.cvr .cvr-err:empty{display:none}',
    '.cvr .cvr-hp{position:absolute;left:-9999px}',
    '.cvr .btn-primary{background:var(--color-accent-700)}'
  ].join('\n');

  var html =
    '<form novalidate>' +
      '<div style="display:grid;gap:8px"><h2 id="cvr-t">Request my CV</h2>' +
      '<p>Tell me who you are. I read every request and reply by email.</p></div>' +
      '<fieldset><legend>I\'d like to</legend>' +
        '<label class="cvr-opt"><input type="radio" name="type" value="View only" checked>View it</label>' +
        '<label class="cvr-opt"><input type="radio" name="type" value="Download a copy">Download it</label></fieldset>' +
      '<label class="cvr-f">Name<input name="name" autocomplete="name" required maxlength="120"></label>' +
      '<label class="cvr-f">Email<input name="email" type="email" autocomplete="email" required maxlength="160"></label>' +
      '<label class="cvr-f">Company or LinkedIn profile<input name="company" autocomplete="organization" required maxlength="200"></label>' +
      '<label class="cvr-f"><div>Message <span>(optional)</span></div><textarea name="message" maxlength="1000"></textarea></label>' +
      '<label class="cvr-hp" aria-hidden="true">Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label>' +
      '<p class="cvr-note">Only I see this, along with the site you came from, such as LinkedIn.</p>' +
      '<p class="cvr-err" role="alert"></p>' +
      '<div class="cvr-row"><button type="button" class="btn btn-ghost" data-close>Cancel</button>' +
      '<button type="submit" class="btn btn-primary">Send request</button></div>' +
    '</form>' +
    '<div class="cvr-done" hidden style="display:none"><h2>Request sent</h2><p></p>' +
    '<div class="cvr-row"><button type="button" class="btn btn-primary" data-close>Close</button></div></div>';

  var dlg, busy = false;

  function build() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    dlg = document.createElement('dialog');
    dlg.className = 'cvr'; dlg.setAttribute('aria-labelledby', 'cvr-t'); dlg.innerHTML = html;
    document.body.appendChild(dlg);
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.closest('[data-close]')) dlg.close();
    });
    dlg.querySelector('form').addEventListener('submit', send);
  }

  function show(done) {
    var f = dlg.querySelector('form'), d = dlg.querySelector('.cvr-done');
    f.hidden = done; f.style.display = done ? 'none' : '';
    d.hidden = !done; d.style.display = done ? '' : 'none';
  }

  function open() {
    if (!dlg) build();
    show(false); error('');
    dlg.showModal();
    dlg.querySelector('[name=name]').focus();
  }

  function error(msg, withMail) {
    var p = dlg.querySelector('.cvr-err'); p.textContent = msg;
    if (withMail) {
      var a = document.createElement('a'); a.href = 'mailto:' + MAIL + '?subject=CV%20request'; a.textContent = 'Email me instead'; a.style.color = 'inherit';
      p.append(' ', a, '.');
    }
    if (msg) p.scrollIntoView({ block: 'nearest' });
  }

  function send(e) {
    e.preventDefault();
    if (busy) return;
    var f = e.target, v = Object.fromEntries(new FormData(f));
    Object.keys(v).forEach(function (k) { v[k] = v[k].trim(); });

    var checks = [['name', 'Add your name.'], ['email', 'Add your email so I can reply.'], ['company', 'Add your company or LinkedIn profile.']];
    for (var i = 0; i < checks.length; i++) if (!v[checks[i][0]]) { error(checks[i][1]); f.elements[checks[i][0]].focus(); return; }
    if (!f.elements.email.checkValidity()) { error('Check the email address, for example name@company.com.'); f.elements.email.focus(); return; }

    var finish = function () {
      dlg.querySelector('.cvr-done p').textContent = 'Thanks, ' + v.name + '. I\'ll look at it and reply to ' + v.email + '.';
      show(true); f.reset(); dlg.querySelector('.cvr-done [data-close]').focus();
    };
    if (v.website) { finish(); return; } /* filled only by bots */

    var body = new URLSearchParams();
    try { v.source = sessionStorage.getItem('vb-source') || 'direct'; } catch (err) { v.source = 'direct'; }
    Object.keys(FIELDS).forEach(function (k) { body.append('entry.' + FIELDS[k], v[k] || ''); });

    var b = f.querySelector('[type=submit]');
    busy = true; b.disabled = true; b.textContent = 'Sending…'; error('');
    fetch(FORM, { method: 'POST', mode: 'no-cors', body: body }).then(function () {
      finish();
      if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: 'cv-request-sent', title: 'Sent a CV request', event: true, referrer: v.source === 'direct' ? '' : v.source });
    }).catch(function () {
      error('That didn\'t send. Check your connection and try again, or', true);
    }).finally(function () { busy = false; b.disabled = false; b.textContent = 'Send request'; });
  }

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('[data-cta$=": request cv"]') : null;
    if (!a) return;
    if (window.VBAdmin && window.VBAdmin.editing && window.VBAdmin.editing()) return; /* editing the button text */
    e.preventDefault();
    open();
  }, true);
})();
