'use strict';
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const app = $('#app'), blad = $('#blad');

/* ---------- Datums en hoeveelheden ---------- */
const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const vandaag = () => iso(new Date());
const alsDatum = s => new Date(s + 'T12:00:00');
function plusMaanden(s, n) {
  const d = alsDatum(s), dag = d.getDate();
  d.setDate(1); d.setMonth(d.getMonth() + n);
  d.setDate(Math.min(dag, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  return iso(d);
}
const toon = s => alsDatum(s).toLocaleDateString('nl-BE', { day: 'numeric', month: 'short', year: 'numeric' });
const dagenTot = s => Math.round((alsDatum(s) - alsDatum(vandaag())) / 864e5);
const maandTekst = n => n === 1 ? '1 maand' : n + ' maanden';
const getal = n => String(Math.round(n * 100) / 100).replace('.', ',');
const leesGetal = s => { const n = parseFloat(String(s).replace(',', '.')); return isFinite(n) && n > 0 ? n : 0; };
const EENHEDEN = ['g', 'kg', 'ml', 'l', 'porties', 'stuks'];
const meerv = (n, e) => n === 1 ? ({ porties: 'portie', stuks: 'stuk' }[e] || e) : e;
function hoeveel(p) {
  if (!p.inhoud) return getal(p.aantal) + ' ×';
  const i = getal(p.inhoud) + ' ' + meerv(p.inhoud, p.eenheid);
  return p.aantal === 1 ? i : `${getal(p.aantal)} × ${i}`;
}
function houd(p) {
  if (p.verval) return { datum: p.verval, zeker: true };
  return { datum: plusMaanden(p.in, bewaartijd(p.naam, p.groep).maanden), zeker: false };
}
function dagHtml(p) {
  const h = houd(p), d = dagenTot(h.datum);
  const kl = d < 0 ? 'over' : d <= 14 ? 'bijna' : '';
  const t = d < 0 ? 'Voorbij' : d === 0 ? 'Vandaag' : d <= 14 ? `Nog ${d} ${d === 1 ? 'dag' : 'dagen'}` : (h.zeker ? 'Vervalt' : 'Best voor');
  return `<span class="dag ${kl}">${t}<br>${toon(h.datum)}</span>`;
}

/* ---------- Gegevens ---------- */
const producten = () => Opslag.lijst('product').map(p => {
  // Frietjes en kroketten zaten vroeger bij de snacks.
  const h = p.groep === 'snacks' && herken(p.naam);
  return h && h.groep === 'aardappel' ? { ...p, groep: 'aardappel' } : p;
});
const opDatum = (a, b) => houd(a).datum < houd(b).datum ? -1 : 1;
const instel = () => ({ personen: 3, thuis: 'peper, zout, olie, boter', vakken: {}, ...(Opslag.haal('instellingen') || {}) });
const vasteSchuiven = g => instel().vakken[g] || GROEPEN[g].schuif;
const schuifNaam = n => {
  const g = Object.keys(GROEPEN).filter(k => k !== 'andere' && vasteSchuiven(k).includes(n)).map(k => GROEPEN[k].kort);
  return g.join(', ') || 'Vrij';
};
// Soortgelijke producten samen, in de vaste schuif van hun groep.
// Zijn er twee schuiven voor een groep, dan die waar nu het minst ligt.
function suggestie(groep, zonder) {
  const ps = producten().filter(p => p.id !== zonder), vast = vasteSchuiven(groep), tel = n => ps.filter(p => p.schuif === n).length;
  const schuif = vast.reduce((a, b) => tel(b) < tel(a) ? b : a), naam = GROEPEN[groep].naam.toLowerCase();
  return { schuif, reden: vast.length > 1 ? `Schuif ${vast.join(' en ')} zijn voor ${naam}, hier ligt nu het minst.` : `Vaste plaats voor ${naam}.${schuif === 7 ? ' Dit is een kleine schuif: past het niet, kies dan een andere.' : ''}` };
}
const nieuwId = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const bewaarProduct = (id, p) => { const { id: _, ...d } = p; Opslag.zet('product', id, d); };

/* ---------- Schermen ---------- */
const IC = {
  zoek: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
  eten: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3v5a3 3 0 0 0 6 0V3M8 3v18M18 21v-7h-3V8c0-3 1.5-5 3-5z"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 8h9M19 8h1M4 16h1M11 16h9"/><circle cx="16" cy="8" r="2.4"/><circle cx="8" cy="16" r="2.4"/></svg>',
  sluit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>'
};
// Plaats van elk vak op de foto, in % van de vriezer
const VAKKEN = [[7.1, 11.8], [18.9, 11.7], [30.8, 11.5], [42.6, 16], [59, 11.5], [70.7, 11.5], [82.3, 11.6]];
let open = false, proef = false, wilLogin = false, uitSchuif = 0;

function teken() {
  if (wilLogin || !Opslag.token && !proef && !producten().length || Opslag.status === 'uitgelogd') { if (!$('#login')) tekenLogin(); return; }
  const ps = producten(), dring = ps.filter(p => dagenTot(houd(p).datum) <= 14);
  const st = { ok: '', lokaal: 'Alleen op dit toestel', offline: 'Geen verbinding, wijzigingen worden later gedeeld' }[Opslag.status];
  if (!$('.podium')) {
    app.innerHTML = `
      <header class="kop"><div><h1>Onze diepvries</h1><p class="klein" id="stand"></p></div>
        <button class="rond" data-doe="maaltijden" aria-label="Wat eten we? Maaltijden voorstellen" title="Wat eten we?">${IC.eten}</button>
        <button class="rond" data-doe="zoek" aria-label="Zoeken in de diepvries">${IC.zoek}</button>
        <button class="rond" data-doe="instellingen" aria-label="Instellingen">${IC.menu}</button></header>
      <div id="let"></div>
      <main class="podium"><div class="vriezer"><div class="binnen"></div>
        ${VAKKEN.map(([t, h], i) => `<button class="schuif" data-doe="schuif" data-n="${i + 1}" style="top:${t}%;height:${h}%">
          <span class="bak" style="background-size:${100 / .708}% ${100 / h * 100}%;background-position:50% ${t / (100 - h) * 100}%"></span><span class="tape"></span></button>`).join('')}
        <div class="deur" role="button" tabindex="0" data-doe="deur"><i class="voor"></i><i class="achter"></i><span class="tik">Tik om te openen</span></div>
      </div></main>
      <footer class="voet"><button class="knop hoofd" data-doe="nieuw">Erin leggen</button><button class="knop donker" data-doe="uithalen">Eruit halen</button></footer>`;
  }
  $('#stand').textContent = `${ps.length} ${ps.length === 1 ? 'product' : 'producten'}${st ? '. ' + st : ''}`;
  $('#let').innerHTML = dring.length ? `<button class="waarschuw" data-doe="dringend" style="width:calc(100% - 32px)">${dring.length === 1 ? '1 product moet' : dring.length + ' producten moeten'} eerst op. Bekijken</button>` : '';
  $('.podium').classList.toggle('open', open);
  $('.deur').setAttribute('aria-label', open ? 'Vriezer sluiten' : 'Vriezer openen');
  document.querySelectorAll('.schuif').forEach(el => {
    const n = +el.dataset.n, inh = ps.filter(p => p.schuif === n), let_ = inh.some(p => dagenTot(houd(p).datum) <= 14);
    $('.tape', el).innerHTML = `<span>${esc(schuifNaam(n))}</span><b class="${let_ ? 'let' : ''}">${inh.length}</b>`;
    el.setAttribute('aria-label', `Schuif ${n}: ${schuifNaam(n)}, ${inh.length} producten`);
    el.tabIndex = open ? 0 : -1;
    el.classList.toggle('uit', n === uitSchuif);
  });
}
function tekenLogin(fout) {
  app.innerHTML = `<form class="login" id="login"><img src="img/icoon-192.png" alt=""><h1>Onze diepvries</h1>
    <div class="veld"><label for="ww">Jullie gedeeld wachtwoord</label><input id="ww" type="password" autocomplete="current-password" required></div>
    ${fout ? `<p class="fout" role="alert">${esc(fout)}</p>` : ''}
    <button class="knop hoofd">Aanmelden</button>
    <button class="knop lijn" type="button" data-doe="proef">${producten().length ? 'Terug naar de diepvries' : 'Eerst uitproberen op dit toestel'}</button>
    <p class="klein">Je blijft aangemeld op dit toestel. ${producten().length ? 'Wat je al ingevuld hebt, blijft staan en wordt na het aanmelden gedeeld.' : 'Wat je tijdens het uitproberen invult, wordt bij het aanmelden mee gedeeld.'}</p></form>`;
}

/* ---------- Bladen ---------- */
let huidig = null;
function toonBlad(titel, html, opnieuw) {
  stopScan();
  blad.innerHTML = `<div class="bladkop"><h2 id="blad-titel">${titel}</h2><button class="rond" data-doe="sluit" aria-label="Sluiten">${IC.sluit}</button></div><div class="inhoud">${html}</div>`;
  huidig = opnieuw || null;
  if (!blad.open) blad.showModal();
}
function sluit() { if (blad.open) blad.close(); }
blad.addEventListener('close', () => { stopScan(); huidig = null; uitSchuif = 0; teken(); });
blad.addEventListener('click', e => { if (e.target === blad) sluit(); });

let meldTijd;
function meld(tekst, ongedaan) {
  const m = $('#melding'); clearTimeout(meldTijd);
  m.innerHTML = `<span>${esc(tekst)}</span>`;
  if (ongedaan) { const b = document.createElement('button'); b.textContent = 'Ongedaan maken'; b.onclick = () => { ongedaan(); m.hidden = true; }; m.append(b); }
  m.hidden = false; meldTijd = setTimeout(() => m.hidden = true, ongedaan ? 8000 : 4000);
}
const regel = p => `<li><button class="product" style="--g:${GROEPEN[p.groep].kleur}" data-doe="product" data-id="${esc(p.id)}"><i></i><span><strong>${esc(p.naam)}</strong><span class="klein">${esc(hoeveel(p))}, ${GROEPEN[p.groep].kort.toLowerCase()}, schuif ${p.schuif}</span></span>${dagHtml(p)}</button></li>`;
const lijstHtml = (ps, leeg) => ps.length ? `<ul class="lijst">${ps.sort(opDatum).map(regel).join('')}</ul>` : `<p class="leeg">${leeg}</p>`;

function toonSchuif(n) {
  uitSchuif = n; teken();
  toonBlad(`Schuif ${n}: ${esc(schuifNaam(n))}`, lijstHtml(producten().filter(p => p.schuif === n), 'Deze schuif is leeg.') +
    `<button class="knop hoofd breed" data-doe="nieuw" data-n="${n}">Iets in deze schuif leggen</button>`, () => toonSchuif(n));
}
function toonDringend() {
  toonBlad('Eerst op te eten', `<p class="klein">Deze producten zijn binnen 14 dagen aan hun datum of erover. Bij -18 °C gaat het vooral om smaak en kwaliteit. Vertrouw je iets niet, gooi het dan weg.</p>` +
    lijstHtml(producten().filter(p => dagenTot(houd(p).datum) <= 14), 'Niets dringends.'), toonDringend);
}
function toonZoek(uit) {
  uit = uit === true;
  const f = () => { const q = plat($('#q').value); $('#res').innerHTML = lijstHtml(producten().filter(p => plat(p.naam + ' ' + GROEPEN[p.groep].naam + ' ' + (p.nota || '')).includes(q)), producten().length ? 'Niets gevonden.' : 'De diepvries is nog leeg.'); };
  const q = $('#q') ? $('#q').value : '';
  toonBlad(uit ? 'Wat haal je eruit?' : 'Alles in de diepvries', `<input id="q" type="search" placeholder="Zoek op naam of groep" aria-label="Zoeken" value="${esc(q)}"><div id="res"></div>`, () => $('#q') && f());
  $('#q').oninput = f; f();
}

/* ---------- Uithalen ---------- */
function toonProduct(id) {
  const p = Opslag.haal(id); if (!p) return sluit();
  const h = houd(p), b = bewaartijd(p.naam, p.groep);
  toonBlad(esc(p.naam), `
    <p>${esc(hoeveel(p))}, schuif ${p.schuif}<br>Ingevroren op ${toon(p.in)}<br>
      ${h.zeker ? `Vervaldatum ${toon(h.datum)}` : `Best opeten voor ${toon(h.datum)} <span class="klein">(${esc(b.wat)}: ${maandTekst(b.maanden)})</span>`}
      ${p.nota ? `<br>${esc(p.nota)}` : ''}</p>
    <form id="uit" class="blok" data-id="${esc(id)}"><h3>Eruit halen</h3>
      <div class="veld"><label for="n">Hoeveel haal je eruit? (er ${p.aantal === 1 ? 'is' : 'zijn'} ${getal(p.aantal)})</label>${stapper('n', Math.min(1, p.aantal), 0.5, p.aantal, 0.5)}<p class="klein" id="blijft" role="status"></p></div>
      <button class="knop donker" data-hoe="stuks" id="uitknop"></button>
      ${p.inhoud ? `<div class="veld"><label for="d">Of vul zelf in hoeveel ${esc(p.eenheid)}</label><div class="rij"><input id="d" inputmode="decimal" autocomplete="off" placeholder="van de ${getal(p.inhoud)}"><button class="knop lijn vast" data-hoe="deel">Dit eruit halen</button></div></div>` : ''}
      <p class="fout" id="uitfout" role="alert" hidden></p></form>
    <button class="knop lijn breed" data-doe="wijzig" data-id="${esc(id)}">Gegevens wijzigen of verplaatsen</button>`, null);
  vernieuwUit();
}
// Wat blijft er over als je n stuks (mag ook een half zijn) eruit haalt?
const rond3 = x => Math.round(x * 1000) / 1000;
function naUithalen(p, n) {
  const rest = rond3(p.aantal - n), heel = Math.floor(rest), stuk = rond3(rest - heel);
  if (rest <= 0) return [];
  if (!p.inhoud || !stuk) return [{ ...p, aantal: rest }];
  const aangebroken = { ...p, aantal: 1, inhoud: rond3(p.inhoud * stuk) };
  return heel ? [{ ...p, aantal: heel }, aangebroken] : [aangebroken];
}
function vernieuwUit() {
  const f = $('#uit'), p = f && Opslag.haal(f.dataset.id); if (!p) return;
  const n = leesGetal($('#n').value), goed = n > 0 && n <= p.aantal, rest = goed ? naUithalen(p, n) : [];
  $('#blijft').textContent = !goed ? `Kies hoogstens ${getal(p.aantal)}.` : rest.length ? `Er blijft ${rest.map(hoeveel).join(' en ')} over.` : 'Er blijft niets over.';
  $('#uitknop').textContent = goed && rest.length ? `${getal(n)} eruit halen` : 'Alles eruit halen';
  $('#uitknop').disabled = !goed;
}
function haalUit(id, hoe) {
  const p = Opslag.haal(id); if (!p) return sluit();
  const oud = { ...p }, fout = t => { const f = $('#uitfout'); f.textContent = t; f.hidden = false; };
  let n, wat;
  if (hoe === 'deel') {
    const d = leesGetal($('#d').value), max = rond3(p.inhoud * p.aantal);
    if (!d) return fout('Vul in hoeveel je eruit haalt.');
    if (d > max) return fout(`Er zit maar ${getal(max)} ${p.eenheid} in.`);
    n = d / p.inhoud; wat = `${getal(d)} ${p.eenheid}`;
  } else {
    n = leesGetal($('#n').value);
    if (!n || n > p.aantal) return fout(`Kies hoogstens ${getal(p.aantal)}.`);
    wat = n === 1 && p.aantal === 1 ? '' : getal(n) + ' ×';
  }
  const rest = naUithalen(p, n), nieuw = rest[1] ? nieuwId() : null;
  if (rest[0]) bewaarProduct(id, rest[0]); else { const { id: _, ...d } = p; Opslag.zet('product', id, d, true); }
  if (nieuw) bewaarProduct(nieuw, rest[1]);
  sluit();
  meld(`${wat} ${p.naam} eruit gehaald`.trim(), () => { bewaarProduct(id, oud); if (nieuw) Opslag.zet('product', nieuw, Opslag.recs[nieuw].data, true); });
}

/* ---------- Erin leggen / wijzigen ---------- */
const stapper = (id, v, min, max, stap = 1) => `<div class="stap"><button type="button" data-stap="-1" data-voor="${id}" aria-label="Minder">−</button><input id="${id}" name="${id}" type="text" inputmode="decimal" autocomplete="off" value="${getal(v)}" data-min="${min}" data-max="${max}" data-grootte="${stap}"><button type="button" data-stap="1" data-voor="${id}" aria-label="Meer">+</button></div>`;
let form = null;
function toonForm(id, schuif) {
  const p = id ? Opslag.haal(id) : null;
  form = { id, groepZelf: !!p, schuifZelf: !!p || !!schuif };
  const v = p || { naam: '', groep: '', aantal: 1, inhoud: '', eenheid: 'g', in: vandaag(), verval: '', nota: '', schuif: schuif || 0 };
  const namen = [...new Set(Object.values(Opslag.recs).filter(r => r.kind === 'product').map(r => r.data.naam))].sort();
  toonBlad(p ? 'Wijzigen' : 'Iets erin leggen', `<form id="form" novalidate class="inhoud" style="padding:0;overflow:visible">
    <div class="veld"><label for="naam">Wat is het?</label><div class="rij"><input id="naam" name="naam" enterkeyhint="done" list="namen" autocomplete="off" value="${esc(v.naam)}" placeholder="bv. gehakt, zalm, spinazie"><button type="button" class="knop lijn vast" data-doe="scan">Scan barcode</button></div>
      <datalist id="namen">${namen.map(n => `<option value="${esc(n)}">`).join('')}</datalist><div id="scanplek"></div></div>
    <fieldset class="veld"><legend>Productgroep</legend><div class="chips">${Object.entries(GROEPEN).map(([k, g]) => `<label class="chip" style="--g:${g.kleur}"><input type="radio" name="groep" id="g-${k}" value="${k}" ${v.groep === k ? 'checked' : ''}><span>${g.naam}</span></label>`).join('')}</div></fieldset>
    <div class="veld"><div class="rij"><div class="veld"><label for="aantal">Aantal</label>${stapper('aantal', v.aantal, 1, 99)}</div>
      <div class="veld"><label for="inhoud">Inhoud per stuk</label><div class="rij" style="gap:6px"><input id="inhoud" name="inhoud" inputmode="decimal" value="${v.inhoud ? getal(v.inhoud) : ''}" placeholder="bv. 500"><select name="eenheid" aria-label="Eenheid">${EENHEDEN.map(e => `<option ${v.eenheid === e ? 'selected' : ''}>${e}</option>`).join('')}</select></div></div></div></div>
    <div class="veld"><label for="in">Ingevroren op</label><input id="in" name="in" type="date" value="${v.in}" max="${vandaag()}"></div>
    <div class="veld"><label for="verval">Vervaldatum (mag leeg blijven)</label><input id="verval" name="verval" type="date" value="${v.verval || ''}"><p class="klein" id="tip"></p></div>
    <fieldset class="veld"><legend>Schuif</legend><p class="klein" id="waarom"></p><div class="kiesschuif">${VAKKEN.map((_, i) => `<label class="${{ 3: 'groot', 6: 'smal' }[i] || ''}"><input type="radio" name="schuif" value="${i + 1}" ${v.schuif === i + 1 ? 'checked' : ''}><b>${i + 1}</b><span>${esc(schuifNaam(i + 1))}${{ 3: ' (grote schuif)', 6: ' (kleine schuif)' }[i] || ''}</span><em></em></label>`).join('')}</div></fieldset>
    <div class="veld"><label for="nota">Nota (mag leeg blijven)</label><input id="nota" name="nota" value="${esc(v.nota || '')}"></div>
    <p class="fout" id="fout" role="alert" hidden></p>
    <button class="knop hoofd breed" id="klaar"></button></form>`);
  vernieuwForm();
}
function vernieuwForm(wat) {
  const f = $('#form'); if (!f) return;
  if (wat === 'naam' && !form.groepZelf) { const h = herken(f.naam.value); f.querySelectorAll('[name=groep]').forEach(r => r.checked = !!h && r.value === h.groep); }
  const g = f.groep.value;
  document.querySelectorAll('.kiesschuif em').forEach(e => e.textContent = '');
  if (g) {
    const s = suggestie(g, form.id);
    if (!form.schuifZelf) f.schuif.value = s.schuif;
    $(`.kiesschuif input[value="${s.schuif}"]`).parentElement.querySelector('em').textContent = 'Voorstel';
    $('#waarom').textContent = `Voorstel: schuif ${s.schuif}. ${s.reden}`;
    const b = bewaartijd(f.naam.value, g), basis = f.in.value || vandaag();
    $('#tip').textContent = f.verval.value ? 'De app gebruikt jullie eigen datum.' : `Leeg: best opeten voor ${toon(plusMaanden(basis, b.maanden))} (${b.wat}: ${maandTekst(b.maanden)}).` +
      (['vlees', 'gevogelte', 'vis'].includes(g) ? ' De datum op vers vlees of verse vis geldt voor de koelkast, laat het veld dan leeg.' : '');
  } else { $('#waarom').textContent = 'Kies eerst een productgroep, dan stelt de app een schuif voor.'; $('#tip').textContent = 'Leeg: de app berekent zelf een datum.'; }
  $('#klaar').textContent = form.id ? 'Bewaren' : f.schuif.value ? `In schuif ${f.schuif.value} leggen` : 'In de diepvries leggen';
}
function bewaarForm() {
  const f = $('#form'), naam = f.naam.value.trim(), aantal = Math.min(99, rond3(leesGetal(f.aantal.value)));
  const fout = !naam ? ['Vul in wat het is.', f.naam] : !f.groep.value ? ['Kies een productgroep.', $('#g-bereid')] : !aantal ? ['Vul een aantal in.', f.aantal] : !f.in.value ? ['Vul in wanneer je het ingevroren hebt.', f.in] : !f.schuif.value ? ['Kies een schuif.', $('.kiesschuif input')] : null;
  if (fout) { $('#fout').textContent = fout[0]; $('#fout').hidden = false; fout[1].focus(); return; }
  const id = form.id || nieuwId(), p = { naam: naam.slice(0, 120), groep: f.groep.value, aantal, inhoud: leesGetal(f.inhoud.value), eenheid: f.eenheid.value, in: f.in.value, verval: f.verval.value, schuif: +f.schuif.value, nota: f.nota.value.trim().slice(0, 300) };
  const was = form.id; bewaarProduct(id, p);
  if (form.code) Opslag.zet('barcode', 'code-' + form.code, { naam: p.naam, inhoud: p.inhoud, eenheid: p.eenheid }); open = true; sluit();
  meld(was ? 'Gewijzigd' : `${p.naam} ligt in schuif ${p.schuif}`, was ? null : () => Opslag.zet('product', id, p, true));
}

/* ---------- Barcode ---------- */
let stroom = null, scanLus = 0;
function stopScan() { scanLus++; if (stroom) { stroom.getTracks().forEach(t => t.stop()); stroom = null; } const s = $('#scanplek'); if (s) s.innerHTML = ''; }
const laadScript = src => new Promise((ok, nok) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); nok(new Error('laden')); }; document.head.append(s); });
async function startScan() {
  if (stroom) return stopScan();
  const plek = $('#scanplek'), lus = ++scanLus;
  plek.innerHTML = '<p class="klein" role="status">Camera wordt gestart…</p>';
  try {
    if (!window.BarcodeDetectionAPI) await laadScript('vendor/barcode.js');
    BarcodeDetectionAPI.setZXingModuleOverrides({ locateFile: p => new URL('vendor/' + p, document.baseURI).href });
    const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } }, audio: false });
    if (lus !== scanLus) return s.getTracks().forEach(t => t.stop());
    stroom = s;
    plek.innerHTML = '<div id="scan"><video playsinline muted></video></div><p class="klein">Hou de barcode in het kader.</p>';
    const v = $('video', plek); v.srcObject = s; await v.play();
    const det = new BarcodeDetectionAPI.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] });
    while (lus === scanLus) {
      const r = v.readyState >= 2 ? await det.detect(v) : [];
      if (lus !== scanLus) return;
      if (r[0]) { stopScan(); return zoekBarcode(r[0].rawValue); }
      await new Promise(k => setTimeout(k, 180));
    }
  } catch (e) {
    if (lus !== scanLus) return;
    stopScan(); console.warn('Scan', e);
    $('#scanplek').innerHTML = `<p class="fout" role="alert">${e.name === 'NotAllowedError' ? 'De camera mag niet gebruikt worden. Sta dat toe in de instellingen van je browser.' : 'De camera start niet. Vul de naam zelf in.'}</p>`;
  }
}
async function zoekBarcode(code) {
  const plek = $('#scanplek'); if (!plek) return;
  plek.innerHTML = `<p class="klein" role="status">Barcode ${esc(code)} opzoeken…</p>`;
  let t, gekend = Opslag.haal('code-' + code);
  try {
    if (!gekend) {
      const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,product_name_nl,brands,quantity`);
      const q = ((await r.json()) || {}).product;
      if (q && (q.product_name_nl || q.product_name)) {
        const m = /([\d.,]+)\s*(kg|g|ml|cl|l)\b/i.exec(q.quantity || '');
        gekend = { naam: q.product_name_nl || q.product_name };
        if (m) { gekend.inhoud = leesGetal(m[1]); gekend.eenheid = m[2].toLowerCase(); if (gekend.eenheid === 'cl') { gekend.inhoud *= 10; gekend.eenheid = 'ml'; } }
        if (q.brands) gekend.merk = q.brands.split(',')[0].trim();
      }
    }
    t = gekend ? 'Gevonden. Kijk de gegevens even na.' : 'Dit product staat niet in de databank. Vul de naam zelf in.';
  } catch (e) { t = 'Opzoeken lukt nu niet. Vul de naam zelf in.'; }
  const f = $('#form'); if (!f) return;
  form.code = code; // eigen naam onthouden voor de volgende keer
  if (gekend) {
    f.naam.value = gekend.merk && !plat(gekend.naam).includes(plat(gekend.merk)) ? `${gekend.naam} (${gekend.merk})` : gekend.naam;
    if (gekend.inhoud) { f.inhoud.value = getal(gekend.inhoud); f.eenheid.value = gekend.eenheid; }
    vernieuwForm('naam');
  }
  $('#scanplek').innerHTML = `<p class="klein" role="status">${esc(t)}</p>`;
}

/* ---------- Maaltijden ---------- */
const naarBasis = (n, e) => e === 'kg' ? [n * 1000, 'g'] : e === 'l' ? [n * 1000, 'ml'] : e === 'stuks' ? [n, 'stuk'] : [n, e];
function voorstellen(personen) {
  const ps = producten().sort(opDatum).map(p => ({ ...p, tags: trefwoorden(p.naam, p.groep) }));
  const thuis = instel().thuis.split(/[,;\n]/).map(s => plat(s).trim()).filter(Boolean);
  const inHuis = n => thuis.some(t => plat(n) === t || plat(n).split(/[^a-z]+/).includes(t));
  const uit = [];
  for (const r of RECEPTEN) {
    const uitVries = [], extra = [], heb = [];
    let hoofd = false; // zit het hoofdingrediënt in de diepvries?
    for (const i of r.ingr) {
      const nodig = i.hoeveel * personen, tekst = `${getal(['stuk', 'snee', 'teen', 'el'].includes(i.eenheid) ? Math.ceil(nodig) : nodig)} ${i.eenheid === 'stuk' ? '' : i.eenheid + ' '}${i.naam}`;
      const m = ps.filter(p => p.tags.some(t => i.tags.includes(t)) && !uitVries.some(u => u.p.id === p.id));
      if (m.length) {
        if (i === r.ingr[0]) hoofd = true;
        // Neem producten tot er genoeg is; oudste eerst.
        let som = 0, meetbaar = true; const eh = naarBasis(1, i.eenheid)[1];
        for (const p of m) {
          uitVries.push({ p, tag: i.tags.find(t => p.tags.includes(t)) });
          const [h, e] = p.inhoud ? naarBasis(p.inhoud * p.aantal, p.eenheid) : [p.aantal, '?'];
          if (e !== eh) { meetbaar = false; break; }
          som += h; if (som >= nodig) break;
        }
        const tekort = naarBasis(nodig, i.eenheid)[0] - som;
        if (meetbaar && tekort > naarBasis(nodig, i.eenheid)[0] * .1) extra.push(`nog ${getal(eh === 'stuk' ? Math.ceil(tekort) : tekort)} ${eh === 'stuk' ? '' : eh + ' '}${i.naam}`);
      } else (inHuis(i.naam) ? heb : extra).push(tekst);
    }
    if (uitVries.some(u => !BIJROL.has(u.tag))) uit.push({ naam: r.naam, minuten: r.minuten, stappen: r.stappen, uitVries: uitVries.map(u => u.p), extra, heb, hoofd });
  }
  for (const p of ps) if (p.groep === 'bereid' && !p.tags.length || p.groep === 'soep' && !p.tags.length && /soep/.test(plat(p.naam))) {
    const te = p.eenheid === 'porties' && p.inhoud ? personen - p.inhoud * p.aantal : 0;
    uit.push({ naam: p.naam, klaar: true, hoofd: true, uitVries: [p], heb: [], extra: te > 0 ? [`nog ${getal(te)} ${te === 1 ? 'portie' : 'porties'} van iets anders`] : [], stappen: 'Laat ontdooien in de koelkast en warm door en door op tot het overal dampend heet is.' });
  }
  const rest = v => Math.min(...v.uitVries.map(p => dagenTot(houd(p).datum)));
  return uit.sort((a, b) => a.extra.length - b.extra.length || b.hoofd - a.hoofd || (rest(b) <= 14) - (rest(a) <= 14) || b.uitVries.length - a.uitVries.length || rest(a) - rest(b));
}
let aantalTonen = 5, personen = 0;
function vraagVoorClaude() {
  const l = producten().sort(opDatum).slice(0, 80).map(p => `- ${p.naam} (${hoeveel(p)}, best voor ${toon(houd(p).datum)})`).join('\n');
  return `Zoek op het internet naar recepten die ik kan maken met wat er in mijn diepvries zit. Voor ${personen} ${personen === 1 ? 'persoon' : 'personen'}.\n\nIn de diepvries:\n${l}\n\nAltijd in huis: ${instel().thuis || 'niets'}\n\nGeef vijf maaltijden. Zet bij elke maaltijd wat ik uit de diepvries gebruik, welke ingrediënten ik nog extra nodig heb en een link naar het recept. Zet de maaltijd waarvoor ik het minst extra nodig heb bovenaan. Gebruik eerst wat bijna vervalt. Antwoord in het Nederlands.`;
}
function toonMaaltijden(meer) {
  if (!personen) personen = instel().personen;
  aantalTonen = meer === true ? aantalTonen + 5 : meer === 'houd' ? aantalTonen : 5;
  const top = meer && $('#blad .inhoud') ? $('#blad .inhoud').scrollTop : 0;
  const v = voorstellen(personen), ps = producten();
  toonBlad('Wat eten we?', `
    <div class="veld"><label for="pers">Aantal personen</label>${stapper('pers', personen, 1, 20)}</div>
    ${v.length ? `<div>${v.slice(0, aantalTonen).map(m => `<article class="maal"><header><h3>${esc(m.naam)}</h3><span class="klein">${m.klaar ? 'Klaar om op te warmen' : m.minuten + ' min'}</span></header>
      <p class="${m.extra.length ? 'nodig' : 'niets'}">${m.extra.length ? `Nog ${m.extra.length} ${m.extra.length === 1 ? 'ingrediënt' : 'ingrediënten'} nodig` : 'Niets extra nodig'}</p>
      ${m.extra.length ? `<p>${esc(m.extra.join(', '))}</p>` : ''}
      ${m.heb.length ? `<p class="klein">Uit de kast: ${esc(m.heb.join(', '))}</p>` : ''}
      <div class="uitlijst">${m.uitVries.map(p => `<button data-doe="product" data-id="${esc(p.id)}">${esc(p.naam)}, schuif ${p.schuif}</button>`).join('')}</div>
      <details><summary>Zo maak je het</summary><p>${esc(m.stappen)}</p></details></article>`).join('')}</div>
      ${v.length > aantalTonen ? '<button class="knop lijn breed" data-doe="meer">Toon nog 5 maaltijden</button>' : ''}`
      : `<p class="leeg">${ps.length ? 'Met wat er nu in de diepvries zit, vind ik geen maaltijd in de ingebouwde lijst.' : 'Leg eerst iets in de diepvries, dan stelt de app maaltijden voor.'}</p>`}
    ${ps.length ? `<div class="blok"><h3>Liever nieuwe ideeën?</h3><p class="klein">Claude zoekt live op het internet met jullie diepvrieslijst. Je hoeft in Claude alleen nog op verzenden te tikken.</p>
      <a class="knop donker" id="claude" target="_blank" rel="noopener" href="https://claude.ai/new?q=${encodeURIComponent(vraagVoorClaude())}">Zoek live met Claude</a>
      <button class="knop lijn" data-doe="kopieer">Vraag kopiëren</button></div>` : ''}`, () => toonMaaltijden('houd'));
  if (meer) $('#blad .inhoud').scrollTop = top;
}

/* ---------- Instellingen ---------- */
const KEUZES = ['1', '2', '3', '4', '5', '6', '7', '1,2', '2,3', '3,4', '4,5', '5,6', '6,7'];
function toonInstellingen() {
  const i = instel();
  toonBlad('Instellingen', `<form id="inst" class="inhoud" style="padding:0;overflow:visible">
    <div class="veld"><label for="personen">Standaard aantal personen</label>${stapper('personen', i.personen, 1, 20)}</div>
    <div class="veld"><label for="thuis">Altijd in huis</label><textarea id="thuis" name="thuis">${esc(i.thuis)}</textarea><p class="klein">Met komma's ertussen. Dit telt bij de maaltijden niet als extra.</p></div>
    <fieldset class="veld"><legend>Vaste schuif per productgroep</legend>${Object.entries(GROEPEN).map(([k, g]) => `<div class="rij" style="align-items:center"><label for="s-${k}">${g.naam}</label><select class="vast" style="width:140px" id="s-${k}" name="s-${k}">${KEUZES.map(c => `<option value="${c}" ${vasteSchuiven(k).join() === c ? 'selected' : ''}>Schuif ${c.replace(',', ' en ')}</option>`).join('')}</select></div>`).join('')}</fieldset>
    <button class="knop hoofd breed">Bewaren</button></form>
    ${Opslag.token ? '<button class="knop lijn breed" data-doe="uitloggen">Afmelden op dit toestel</button>' : '<button class="knop donker breed" data-doe="aanmelden">Aanmelden om te delen</button>'}
    <details><summary>Hoe berekent de app de datum?</summary><p class="klein" style="padding-top:8px">De bewaartijden zijn richtwaarden bij -18 °C, op basis van VRT NWS, Testaankoop en het Voedingscentrum. Voor snacks, aardappelproducten, wild en kruiden zijn het schattingen: kijk daar liefst op de verpakking.</p></details>
    <p class="klein">Productgegevens bij barcodes: Open Food Facts.<br>Gemaakt door Sven Beirnaert met hulp van Claude AI</p>`);
}

/* ---------- Bediening ---------- */
const DOE = {
  deur() { open = !open; teken(); },
  schuif: b => toonSchuif(+b.dataset.n), product: b => toonProduct(b.dataset.id), nieuw: b => toonForm(null, +b.dataset.n || 0), wijzig: b => toonForm(b.dataset.id),
  zoek: () => toonZoek(), uithalen: () => toonZoek(true), dringend: toonDringend, instellingen: toonInstellingen, sluit, scan: startScan,
  maaltijden() { personen = 0; toonMaaltijden(); }, meer: () => toonMaaltijden(true),
  async kopieer() { try { await navigator.clipboard.writeText(vraagVoorClaude()); meld2('Gekopieerd. Plak de vraag in Claude.'); } catch (e) { meld2('Kopiëren lukt niet op dit toestel.'); } },
  proef() { proef = true; wilLogin = false; Opslag.status = 'lokaal'; app.innerHTML = ''; teken(); }, aanmelden() { wilLogin = true; sluit(); teken(); },
  async uitloggen() {
    const n = Object.keys(Opslag.vuil).length;
    if (n && !confirm('Er zijn wijzigingen die nog niet gedeeld zijn. Die gaan verloren als je nu afmeldt. Toch afmelden?')) return;
    await Opslag.logout(); proef = false; open = false; sluit(); app.innerHTML = ''; teken();
  }
};
// Een melding achter een open blad zie je niet: toon ze dan in de knop zelf.
function meld2(t) { const b = $('[data-doe=kopieer]'); if (b) b.textContent = t; }
document.addEventListener('click', e => {
  const s = e.target.closest('[data-stap]');
  if (s) { const i = $('#' + s.dataset.voor); const g = +i.dataset.grootte, w = leesGetal(i.value) + s.dataset.stap * g; i.value = getal(Math.min(+i.dataset.max, Math.max(Math.min(+i.dataset.min, +i.dataset.max), Math.round(w / g) * g))); i.dispatchEvent(new Event('change', { bubbles: true })); return; }
  const b = e.target.closest('[data-doe]'); if (b) DOE[b.dataset.doe](b);
});
document.addEventListener('keydown', e => {
  // Enter bij de naam sluit het toetsenbord, maar bewaart nog niet.
  if (e.key === 'Enter' && e.target.id === 'naam') { e.preventDefault(); return e.target.blur(); }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('deur')) { e.preventDefault(); DOE.deur(); } });
document.addEventListener('input', e => { if (e.target.id === 'naam') vernieuwForm('naam'); if (e.target.id === 'n') vernieuwUit(); });
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'pers') { personen = Math.min(20, Math.max(1, Math.round(leesGetal(t.value)) || 1)); return toonMaaltijden('houd'); }
  if (t.id === 'n') vernieuwUit();
  if (!t.closest('#form')) return;
  if (t.name === 'groep') form.groepZelf = true;
  if (t.name === 'schuif') form.schuifZelf = true;
  vernieuwForm(t.name);
});
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target;
  if (f.id === 'form') bewaarForm();
  if (f.id === 'uit') haalUit(f.dataset.id, document.activeElement.id === 'd' ? 'deel' : e.submitter ? e.submitter.dataset.hoe : 'stuks');
  if (f.id === 'inst') {
    const vakken = {}; Object.keys(GROEPEN).forEach(k => vakken[k] = f['s-' + k].value.split(',').map(Number));
    Opslag.zet('instelling', 'instellingen', { personen: Math.min(20, Math.max(1, Math.round(leesGetal(f.personen.value)) || 3)), thuis: f.thuis.value.trim(), vakken });
    sluit(); meld('Bewaard');
  }
  if (f.id === 'login') {
    const b = $('.hoofd', f); b.disabled = true; b.textContent = 'Even geduld…';
    try {
      const r = await Opslag.login($('#ww').value);
      if (r) return tekenLogin(r === 'geblokkeerd' ? 'Te veel foute pogingen. Probeer het over een kwartier opnieuw.' : 'Dat wachtwoord klopt niet.');
      wilLogin = false; app.innerHTML = ''; teken();
    } catch (x) { tekenLogin(x.code === 'PGRST202' ? 'De gedeelde opslag staat nog niet klaar. Voer eerst het databasescript uit in Supabase.' : 'Geen verbinding met de gedeelde opslag. Probeer het straks opnieuw.'); }
  }
});

// iPhone: na het toetsenbord blijft de pagina soms verschoven staan, zodat tikken
// naast de knop terechtkomt. Zet ze dan terug op haar plaats.
const typt = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) && !['radio', 'checkbox'].includes(document.activeElement.type);
const rechtzetten = () => { if (!typt() && (window.scrollY || window.scrollX || window.visualViewport?.offsetTop)) window.scrollTo(0, 0); };
document.addEventListener('focusout', () => [50, 300, 600].forEach(ms => setTimeout(rechtzetten, ms)));
window.visualViewport?.addEventListener('resize', () => setTimeout(rechtzetten, 50));

Opslag.laad();
Opslag.luister = () => {
  if ($('#login')) return;
  teken(); if (blad.open && huidig && !blad.contains(document.activeElement?.closest('input'))) huidig();
};
teken(); Opslag.sync();
document.addEventListener('visibilitychange', () => { if (!document.hidden) { Opslag.sync(); teken(); } });
window.addEventListener('online', () => Opslag.sync());
setInterval(() => { if (!document.hidden) Opslag.sync(); }, 20000);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(e => console.warn('sw', e));
