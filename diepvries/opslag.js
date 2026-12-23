// Bewaart alles op het toestel en houdt het gelijk met de gedeelde database.
const Opslag = {
  recs: {}, vuil: {}, sinds: 0, token: null, status: 'lokaal', luister: () => {},
  SLEUTEL: 'diepvries-1',
  laad() {
    try {
      const d = JSON.parse(localStorage.getItem(this.SLEUTEL) || '{}');
      this.recs = d.recs || {}; this.vuil = d.vuil || {}; this.sinds = d.sinds || 0; this.token = d.token || null;
    } catch (e) { /* begin leeg */ }
  },
  bewaar() {
    try { localStorage.setItem(this.SLEUTEL, JSON.stringify({ recs: this.recs, vuil: this.vuil, sinds: this.sinds, token: this.token })); }
    catch (e) { console.warn('Bewaren op toestel lukt niet', e); }
  },
  zet(kind, id, data, weg = false) {
    this.recs[id] = { id, kind, data, updated_at: new Date().toISOString(), deleted: weg };
    this.vuil[id] = 1; this.bewaar(); this.luister(); this.sync();
  },
  lijst(kind) { return Object.values(this.recs).filter(r => r.kind === kind && !r.deleted).map(r => ({ id: r.id, ...r.data })); },
  haal(id) { const r = this.recs[id]; return r && !r.deleted ? { id, ...r.data } : null; },

  async rpc(naam, body) {
    const C = window.DIEPVRIES_CONFIG;
    const r = await fetch(C.url + '/rest/v1/rpc/' + naam, {
      method: 'POST', headers: { apikey: C.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    });
    const j = await r.json().catch(() => null);
    if (!r.ok) throw Object.assign(new Error((j && j.message) || 'Fout ' + r.status), { code: (j && j.code) || r.status });
    return j;
  },
  async login(wachtwoord) {
    const j = await this.rpc('diepvries_login', { p_wachtwoord: wachtwoord });
    if (!j.ok) return j.reden;
    this.token = j.token; this.sinds = 0; this.bewaar();
    await this.sync();
    return null;
  },
  async logout() {
    const t = this.token;
    if (t) { try { await this.rpc('diepvries_uitloggen', { p_token: t }); } catch (e) { /* offline */ } }
    this.recs = {}; this.vuil = {}; this.sinds = 0; this.token = null; this.status = 'lokaal'; this.bewaar(); this.luister();
  },
  async sync() {
    if (!this.token) return;
    if (this.bezig) { this.opnieuw = true; return; }
    this.bezig = true;
    try {
      do {
        this.opnieuw = false;
        const ids = Object.keys(this.vuil).slice(0, 200);
        const mee = ids.map(id => this.recs[id]);
        const j = await this.rpc('diepvries_sync', { p_token: this.token, p_sinds: this.sinds, p_wijzigingen: mee });
        if (!j.ok) { this.token = null; this.status = 'uitgelogd'; this.bewaar(); break; }
        // Alleen wat intussen niet opnieuw gewijzigd is, is klaar.
        mee.forEach(r => { if (this.recs[r.id] === r) delete this.vuil[r.id]; });
        j.rijen.forEach(r => { if (!this.vuil[r.id]) this.recs[r.id] = r; });
        this.sinds = j.sinds; this.status = 'ok'; this.bewaar();
        if (Object.keys(this.vuil).length) this.opnieuw = true;
      } while (this.opnieuw);
    } catch (e) { this.status = 'offline'; console.warn('Sync', e.message); }
    this.bezig = false; this.luister();
  }
};
