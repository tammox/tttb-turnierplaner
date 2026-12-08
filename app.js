(function(){
"use strict";
// =====================================================================
//  TabletopTeamBerlin · Turnierplaner
//  Nur Terminplanung: Welche Turniere nimmt das Team wahr?
//  Termine aus tabletopturniere.de (Age of Sigmar), Abstimmung pro Person,
//  Ergebnis kommt automatisch aus dem Kalender, außer man stimmt selbst ab.
//  Speicher: localStorage dieses Browsers (Export/Import in der Verwaltung).
// =====================================================================
const STORE = "ttb_state_v1", ME_KEY = "ttb_me", PREF_KEY = "ttb_prefs";
// ---- Firebase: hier die Werte aus der Firebase-Konsole eintragen (Projekteinstellungen → Meine Apps → Web-App → Konfiguration).
// Leer gelassen läuft der Planer nur lokal in diesem Browser.
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyA0wZkoPzo7JV_lltmEzNoekZyTf61ahhI",
  authDomain: "unc-spielplanung.firebaseapp.com",
  projectId: "unc-spielplanung",
  storageBucket: "unc-spielplanung.firebasestorage.app",
  messagingSenderId: "483396227510",
  appId: "1:483396227510:web:163719b981262deaedf117"
};
const CLOUD = !!(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId && window.firebase);
const T3 = "https://www.tabletopturniere.de/t3_tournament.php?tid=";
// Turniere von tabletopturniere.de/overview?gid=142 (Stand 08.12.2026)
const SEED_AT = "08.12.2026";
const SEED = [{"tid":"41956","date":"2026-12-12","name":"N³ Cup V - Warhammer Age of Sigmar","plz":"90411","city":"Nürnberg","slots":"34/30"},{"tid":"41992","date":"2026-12-12","name":"Fumble Bowl VII -Age of Sigmar","plz":"53229","city":"Bonn","slots":"29/24"},{"tid":"39893","date":"2026-12-12","name":"33th Blue and White Wolves Games Clash","plz":"39108","city":"Magdeburg","slots":"16/20"},{"tid":"41480","date":"2026-12-12","name":"34. Bedburger Scheunenrangeln","plz":"50181","city":"Bedburg","slots":"23/40"},{"tid":"41918","date":"2026-12-19","name":"Age of Oheim IX","plz":"97508","city":"Obereuerheim","slots":"34/30"},{"tid":"41221","date":"2026-12-20","name":"9. Würfelpech AoS-Hausturnier","plz":"06114","city":"Halle (Saale)","slots":"16/14"},{"tid":"41872","date":"2026-12-27","name":"Wir helfen Kindern","plz":"89075","city":"Ulm","slots":"12/14"},{"tid":"41717","date":"2027-01-06","name":"8. AOS Turnier der Tabletop Knights","plz":"84489","city":"Burghausen","slots":"20/30"},{"tid":"41308","date":"2027-01-16","name":"6. AoS Hansecup (Lüneburg) a part of „The Gargoyle Games\"","plz":"21357","city":"Bardowick","slots":"17/18"},{"tid":"42222","date":"2027-01-17","name":"Holoclash AoS Nr.2 / 2000pts Turnier","plz":"49835","city":"Wietmarschen","slots":"17/20"},{"tid":"41644","date":"2027-01-23","name":"Baltic Bash GT 4","plz":"18107","city":"Rostock","slots":"27/40"},{"tid":"38509","date":"2027-01-23","name":"HAMBURG MAJOR AOS 2027 (WCW/ITC)","plz":"22457","city":"Hamburg","cancelled":1},{"tid":"41801","date":"2027-01-24","name":"AoS: Würfelhammer von Obersendling 10","plz":"81379","city":"München","slots":"30/24"},{"tid":"42004","date":"2027-01-30","name":"HSH Tabletop Brawl Vol1","plz":"13051","city":"Berlin","slots":"21/14"},{"tid":"42414","date":"2027-01-30","name":"32. Würfelgötter AoS Turnier","plz":"45894","city":"Gelsenkirchen","slots":"5/32"},{"tid":"41885","date":"2027-01-31","name":"AOS Sauerland Series 2027 Vol. 1","plz":"59821","city":"Arnsberg","slots":"55/40"},{"tid":"42297","date":"2027-02-06","name":"Würfelsturm im Werratal - 2027 Edition","plz":"37214","city":"Witzenhausen","slots":"1/18"},{"tid":"42224","date":"2027-02-06","name":"2. TBP Cup AOS","plz":"14473","city":"Potsdam","slots":"10/22"},{"tid":"42371","date":"2027-02-13","name":"34th Blue and White Wolves Games Clash","plz":"39104","city":"Magdeburg","slots":"0/20"},{"tid":"42245","date":"2027-02-20","name":"Drachenfeuer 12","plz":"86733","city":"Alerheim","slots":"25/24"},{"tid":"42319","date":"2027-02-20","name":"17. AoS Eastside Clash","plz":"04315","city":"Leipzig","slots":"0/24"},{"tid":"42082","date":"2027-02-20","name":"Grand Alliance Baden II","plz":"79110","city":"Freiburg Im Breisgau","slots":"29/20"},{"tid":"42434","date":"2027-02-20","name":"10. Kölner Dom Gemetzel","plz":"50676","city":"Köln","slots":"0/24"},{"tid":"41742","date":"2027-02-27","name":"BAYERN MAJOR AOS 2027 (ITC/WCW)","plz":"93047","city":"Regensburg","slots":"52/50"},{"tid":"41900","date":"2027-02-27","name":"Excubito´s Spring Brawl","plz":"76149","city":"Karlsruhe-Nordstadt","slots":"31/24"},{"tid":"41158","date":"2027-03-05","name":"The Gargoyle Games (Age of Sigmar)","plz":"23554","city":"Lübeck","slots":"61/200"},{"tid":"42089","date":"2027-03-13","name":"6. Noris Cup AoS","plz":"91126","city":"Schwabach","slots":"11/18"},{"tid":"42189","date":"2027-03-20","name":"9. AOS Turnier der Tabletop Knights (2-Täger)","plz":"84489","city":"Burghausen","slots":"11/32"},{"tid":"38510","date":"2027-04-10","name":"LEIPZIG MAJOR AOS 2027 - Caggtus-LAN Messe Leipzig","plz":"04356","city":"Hamburg","slots":"18/48"},{"tid":"42372","date":"2027-04-10","name":"35th Blue and White Wolves Games Clash","plz":"39104","city":"Magdeburg","slots":"0/20"},{"tid":"41645","date":"2027-04-17","name":"Baltic Bash Team Edition 3","plz":"18107","city":"Rostock","slots":"7/42"},{"tid":"41889","date":"2027-04-25","name":"AOS Sauerland Series 2027 Vol. 2","plz":"59821","city":"Arnsberg","slots":"6/40"},{"tid":"42241","date":"2027-05-01","name":"ExcubiCon 2027 - Age of Sigmar","plz":"76337","city":"Waldbronn","slots":"10/36"},{"tid":"41753","date":"2027-05-15","name":"GERMAN SUPER MAJOR AOS 2027 (ITC/WCW)","plz":"38120","city":"Braunschweig","slots":"14/64"},{"tid":"42323","date":"2027-05-15","name":"18. AoS Eastside Clash","plz":"04315","city":"Leipzig","slots":"0/24"},{"tid":"41326","date":"2027-05-22","name":"Wicked Dice Tournament 2027 | AoS","plz":"82269","city":"Geltendorf","slots":"130/80"},{"tid":"42373","date":"2027-06-12","name":"36th Blue and White Wolves Games Clash","plz":"39104","city":"Magdeburg","slots":"0/20"},{"tid":"41770","date":"2027-06-19","name":"FRANKEN MAJOR AOS 2027 (WCW/ITC)","plz":"96117","city":"Memmelsdorf","slots":"26/50"},{"tid":"41940","date":"2027-07-03","name":"Age of Sigmar Cup Volume 1","plz":"42489","city":"Wülfrath","slots":"4/18"},{"tid":"41755","date":"2027-08-07","name":"KREFELD MAJOR AOS 2027 - WCW/ITC","plz":"47805","city":"Krefeld","slots":"11/48"},{"tid":"42374","date":"2027-08-14","name":"37th Blue and White Wolves Games Clash","plz":"39104","city":"Magdeburg","slots":"0/20"},{"tid":"41767","date":"2027-09-18","name":"HESSEN MAJOR AOS 2027 (WCW/ITC)","plz":"36251","city":"Bad Hersfeld","slots":"21/48"},{"tid":"42050","date":"2027-09-18","name":"4. Dresdner Festspiele (in AoS)","plz":"01307","city":"Dresden","slots":"6/32"},{"tid":"41646","date":"2027-09-25","name":"Baltic Bash Team Edition 4","plz":"18107","city":"Rostock","slots":"3/42"},{"tid":"42270","date":"2027-09-25","name":"10. AOS Turnier der Tabletop Knights","plz":"84489","city":"Burghausen","slots":"2/50"},{"tid":"42431","date":"2027-09-25","name":"Hammers of Ortenau 7.0","plz":"77652","city":"Offenburg","slots":"0/30"},{"tid":"42375","date":"2027-10-09","name":"38th Blue and White Wolves Games Clash","plz":"39104","city":"Magdeburg","slots":"0/20"},{"tid":"41892","date":"2027-10-17","name":"AOS Sauerland Series 2027 Vol. 3","plz":"59821","city":"Arnsberg","slots":"3/40"},{"tid":"42180","date":"2027-11-12","name":"Raccoon Rumble 2027: AOS | GW WM Qualifier","plz":"95030","city":"Hof","slots":"0/200"},{"tid":"41757","date":"2027-11-28","name":"LEIPZIG MAJOR TEAM AOS (WCW/ITC)","plz":"04435","city":"Schkeuditz","slots":"3/48"},{"tid":"42376","date":"2027-12-11","name":"39th Blue and White Wolves Games Clash","plz":"39104","city":"Magdeburg","slots":"0/20"}];
const FACTIONS = ["Stormcast Eternals", "Cities of Sigmar", "Daughters of Khaine", "Fyreslayers", "Idoneth Deepkin", "Kharadron Overlords", "Lumineth Realm-lords", "Seraphon", "Sylvaneth",
  "Blades of Khorne", "Disciples of Tzeentch", "Hedonites of Slaanesh", "Maggotkin of Nurgle", "Skaven", "Slaves to Darkness", "Helsmiths of Hashut",
  "Flesh-eater Courts", "Nighthaunt", "Ossiarch Bonereapers", "Soulblight Gravelords",
  "Gloomspite Gitz", "Ironjawz", "Kruleboyz", "Bonesplitterz", "Ogor Mawtribes", "Sons of Behemat"];
const ST = { yes: "Ja", maybe: "Vielleicht", no: "Nein" };
const ico = (d, sw) => '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (sw || 2.6) + '" stroke-linecap="square" aria-hidden="true">' + d + '</svg>';
const ICO = {
  yes: ico('<path d="M4 12.5l5 5L20 6.5"/>', 3), no: ico('<path d="M5 5l14 14M19 5L5 19"/>', 3),
  maybe: ico('<path d="M7 8.5a5 5 0 1 1 7.6 4.2c-1.5.8-2.1 1.5-2.1 2.8"/><path d="M12.5 20.5v.01"/>', 2.8),
  ext: ico('<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>', 2.2), cal: ico('<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>', 2.2),
  left: ico('<path d="M15 5l-7 7 7 7"/>'), right: ico('<path d="M9 5l7 7-7 7"/>'), x: ico('<path d="M6 6l12 12M18 6L6 18"/>'),
  plus: ico('<path d="M12 5v14M5 12h14"/>', 2.8), pin: ico('<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.2"/>', 2.2)
};
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = p => p + "_" + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
const pad = n => String(n).padStart(2, "0");
const iso = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const today = () => iso(new Date());
const dOf = s => new Date(s + "T00:00:00");
const WD = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const fmtDay = s => { const d = dOf(s); return WD[d.getDay()] + " " + pad(d.getDate()) + "." + pad(d.getMonth() + 1) + "."; };
const fmtLong = s => { const d = dOf(s); return WD[d.getDay()] + ", " + pad(d.getDate()) + "." + pad(d.getMonth() + 1) + "." + d.getFullYear(); };

// ---------- Zustand ----------
// Filter sind persönlich und bleiben im Browser
const prefs = (() => { try { return Object.assign({ hideCancelled: true }, JSON.parse(localStorage.getItem(PREF_KEY) || "{}")); } catch (e) { return { hideCancelled: true }; } })();
const savePrefs = () => { try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) {} };
let state = CLOUD ? null : load();
function defaultState(){ return { players: [], tournaments: [], votes: {}, cal: {} }; }
function load(){
  let s = null; try { s = JSON.parse(localStorage.getItem(STORE) || "null"); } catch (e) {}
  s = Object.assign(defaultState(), s || {});
  mergeSeed(s);
  return s;
}
// neue Turniere aus der mitgelieferten Liste ergänzen, bekannte (gleiche T³-ID) aktualisieren
function mergeSeed(s){
  SEED.forEach(x => {
    const t = s.tournaments.find(y => y.tid === x.tid);
    if (!t) s.tournaments.push(Object.assign({ id: "t3_" + x.tid, src: "t3" }, x));
    else if (t.src === "t3" && !t.edited){ Object.assign(t, x); if (!x.cancelled) delete t.cancelled; }
  });
}
function save(){ if (CLOUD) return; try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { alert("Speichern fehlgeschlagen: " + e.message); } }
// Änderung: sofort lokal anzeigen; mit Firebase wird dieselbe Änderung in einer Transaktion auf den aktuellen
// Server-Stand angewendet. So gehen gleichzeitige Abstimmungen mehrerer Leute nicht verloren.
function mutate(fn){
  if (!state) return;
  fn(state); render();
  if (!CLOUD){ save(); return; }
  fsDb.runTransaction(async tx => {
    const snap = await tx.get(dbRef);
    if (!snap.exists) throw new Error("Team-Stand nicht gefunden");
    const cur = Object.assign(defaultState(), snap.data());
    fn(cur);
    if (!Array.isArray(cur.players) || !Array.isArray(cur.tournaments)) throw new Error("ungültiger Stand");
    tx.set(dbRef, JSON.parse(JSON.stringify(cur)));
  }).catch(e => { console.error(e); setSync("Speichern fehlgeschlagen: " + (e.code || e.message)); });
}
let fsDb = null, dbRef = null;
function setSync(t){ const el = document.getElementById("sync"); if (el) el.textContent = t || ""; }
const players = () => state.players.filter(p => !p.inactive);
const playerById = id => state.players.find(p => p.id === id);
function getMe(){ const id = localStorage.getItem(ME_KEY) || ""; return playerById(id) ? id : ""; }

// ---------- Kalender & Abstimmung ----------
// Kalendereinträge pro Person: { id, type: "free"|"block", start, end, note }
// Einzelne Tage gehen vor Zeiträumen, sonst gilt der zuletzt angelegte Eintrag.
function calStatus(pid, ds){
  const items = (state.cal[pid] || []).filter(i => ds >= i.start && ds <= (i.end || i.start));
  if (!items.length) return null;
  const single = items.filter(i => (i.end || i.start) === i.start);
  const win = (single.length ? single : items).slice(-1)[0];
  return { st: win.type === "free" ? "yes" : "no", item: win };
}
// Ergebnis pro Person: eigene Abstimmung geht vor, sonst Kalender, sonst offen
function effVote(t, pid){
  const v = (state.votes[t.id] || {})[pid];
  if (v) return { st: v, src: "manual" };
  const c = calStatus(pid, t.date);
  if (c) return { st: c.st, src: "cal", note: c.item.note || "" };
  return { st: "", src: "" };
}
function tally(t){
  const r = { yes: [], maybe: [], no: [], open: [] };
  players().forEach(p => { const v = effVote(t, p.id); (r[v.st] || r.open).push({ p: p, v: v }); });
  return r;
}
function setVote(tid, pid, st){
  mutate(s => { s.votes[tid] = s.votes[tid] || {}; if (!st || s.votes[tid][pid] === st) delete s.votes[tid][pid]; else s.votes[tid][pid] = st; });
}
const tUrl = t => t.url || (t.tid ? T3 + t.tid : "");
const slotInfo = t => { const m = /^(\d+)\/(\d+)$/.exec(t.slots || ""); return m ? { a: +m[1], b: +m[2], full: +m[1] >= +m[2] } : null; };
const nearBerlin = t => /^1[0-6]/.test(t.plz || "");

// ---------- Kleinteile ----------
function avatar(p, cls){
  if (p.avatar) return '<span class="av ' + (cls || "") + '"><img src="' + esc(p.avatar) + '" alt=""></span>';
  const ini = (p.name || "?").trim().split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase();
  let h = 0; for (const c of p.id) h = (h * 31 + c.charCodeAt(0)) % 360;
  return '<span class="av ' + (cls || "") + '" style="--h:' + h + '">' + esc(ini) + '</span>';
}
const srcLabel = v => v.src === "manual" ? "selbst abgestimmt" : v.src === "cal" ? "aus dem Kalender" + (v.note ? " (" + v.note + ")" : "") : "noch offen";

// ---------- Turnierliste ----------
const UIS = { open: null, showPast: false };
function visibleTournaments(){
  return state.tournaments.filter(t => !(prefs.hideCancelled && t.cancelled)).sort((a, b) => a.date.localeCompare(b.date) || a.name.localeCompare(b.name));
}
function renderMain(){
  const me = getMe(), td = today(), all = visibleTournaments();
  const up = all.filter(t => t.date >= td), past = all.filter(t => t.date < td);
  const yesAny = up.filter(t => tally(t).yes.length);
  let h = '<section class="hero">' +
    '<div><h1>Turniere</h1><p class="lead">Age of Sigmar · ' + up.length + ' anstehende Termine' + (yesAny.length ? ' · <b>' + yesAny.length + '</b> mit Zusagen' : '') + '</p></div>' +
    '<div class="filters">' +
      ['fCancel|hideCancelled|Abgesagte ausblenden', 'fYes|onlyYes|Nur mit Zusagen', 'fNear|onlyNear|Nur Berlin & Umgebung'].map(x => { const [id, k, l] = x.split("|");
        return '<label class="fchip' + (prefs[k] ? " on" : "") + '"><input type="checkbox" id="' + id + '"' + (prefs[k] ? " checked" : "") + '><span class="fbox">' + ICO.yes + '</span>' + esc(l) + '</label>'; }).join("") +
    '</div></section>';
  if (!players().length) h += '<div class="note">Noch keine Spieler:innen angelegt. <a href="#manage">In der Verwaltung hinzufügen</a>, dann kann abgestimmt werden.</div>';
  else if (!me) h += '<div class="note">Oben rechts auswählen, wer du bist – dann kannst du abstimmen.</div>';
  const list = up.filter(t => (!prefs.onlyYes || tally(t).yes.length) && (!prefs.onlyNear || nearBerlin(t)));
  h += '<div class="tlist">' + listHtml(list, me) + '</div>';
  if (past.length){
    h += '<button type="button" class="linkbtn past-t" data-past>' + (UIS.showPast ? "▾" : "▸") + ' Vergangene Turniere (' + past.length + ')</button>';
    if (UIS.showPast) h += '<div class="tlist past">' + listHtml(past.slice().reverse(), me, true) + '</div>';
  }
  return h;
}
function listHtml(list, me, isPast){
  if (!list.length) return '<p class="empty">Keine Turniere für diese Auswahl.</p>';
  let h = "", lastM = "";
  list.forEach(t => {
    const m = t.date.slice(0, 7);
    if (m !== lastM && !isPast){ lastM = m; h += '<div class="mhead">' + MONTHS[+m.slice(5) - 1] + ' ' + m.slice(0, 4) + '</div>'; }
    h += rowHtml(t, me, isPast);
  });
  return h;
}
function rowHtml(t, me, isPast){
  const tl = tally(t), si = slotInfo(t), mv = me ? effVote(t, me) : null, open = UIS.open === t.id;
  const url = tUrl(t);
  const meBtns = me && !isPast ? '<div class="vote" role="group" aria-label="Meine Abstimmung">' + ["yes", "maybe", "no"].map(k =>
      '<button type="button" class="vb vb-' + k + (mv.st === k ? (mv.src === "cal" ? " on cal" : " on") : "") + '" data-vote="' + k + '" data-t="' + t.id + '" title="' + ST[k] + (mv.st === k && mv.src === "cal" ? " – aus deinem Kalender, klicken zum Bestätigen" : "") + '">' + ICO[k] + '</button>').join("") + '</div>' : '<div class="vote"></div>';
  let h = '<div class="trow' + (t.cancelled ? " cancelled" : "") + (tl.yes.length ? " has-yes" : "") + (open ? " open" : "") + '" data-row="' + t.id + '">' +
    '<div class="t-date"><b>' + fmtDay(t.date).slice(3) + '</b><span>' + fmtDay(t.date).slice(0, 2) + '</span></div>' +
    '<div class="t-main"><div class="t-name">' + esc(t.name) + (url ? ' <a class="t-ext" href="' + esc(url) + '" target="_blank" rel="noopener" title="Auf tabletopturniere.de öffnen">' + ICO.ext + '</a>' : '') + '</div>' +
      '<div class="t-meta"><button type="button" class="t-loc" data-map="' + t.id + '" title="Auf der Karte zeigen">' + ICO.pin + ' ' + esc((t.plz ? t.plz + " " : "") + (t.city || "")) + (t.geo ? ' <span class="km">· ' + kmFromBerlin(t.geo) + ' km</span>' : '') + '</button>' + (nearBerlin(t) ? ' <span class="tag near">nah</span>' : '') +
      (t.cancelled ? ' <span class="tag bad">abgesagt</span>' : si ? ' <span class="slots' + (si.full ? " full" : "") + '" title="Anmeldungen / Plätze">' + si.a + '/' + si.b + (si.full ? ' · voll' : '') + '</span>' : '') +
      (t.src !== "t3" ? ' <span class="tag">eigener Termin</span>' : '') + '</div></div>' +
    '<button type="button" class="t-team" data-team="' + t.id + '" aria-expanded="' + open + '">' +
      '<span class="cnt c-yes">' + ICO.yes + tl.yes.length + '</span><span class="cnt c-maybe">' + ICO.maybe + tl.maybe.length + '</span><span class="cnt c-no">' + ICO.no + tl.no.length + '</span>' +
      '</button>' + meBtns + '</div>';
  if (open) h += detailHtml(t, me, isPast);
  return h;
}
function detailHtml(t, me, isPast){
  const tl = tally(t);
  const grp = (k, lbl) => tl[k].length ? '<div class="dgrp d-' + k + '"><h4>' + lbl + ' · ' + tl[k].length + '</h4>' + tl[k].map(x =>
    '<div class="dp">' + avatar(x.p, "sm") + '<span class="dn">' + esc(x.p.name) + '</span><span class="ds">' + esc(srcLabel(x.v)) + '</span>' +
    '</div>').join("") + '</div>' : '';
  return '<div class="tdetail" data-detail="' + t.id + '"><div class="dgrid">' + grp("yes", "Ja") + grp("maybe", "Vielleicht") + grp("no", "Nein") + grp("open", "Noch offen") + '</div>' +
    '<p class="dhint">' + fmtLong(t.date) + '. „Aus dem Kalender“ wird automatisch übernommen, eine eigene Abstimmung überschreibt es. Ein zweiter Klick auf die eigene Auswahl nimmt sie zurück.</p></div>';
}
// Tooltip beim Drüberfahren (Desktop)
function popFor(btn){
  const t = state.tournaments.find(x => x.id === btn.dataset.team); if (!t) return;
  const tl = tally(t), pop = document.getElementById("pop");
  const line = (k, lbl) => tl[k].length ? '<div class="pl pl-' + k + '"><b>' + lbl + ':</b> ' + tl[k].map(x => esc(x.p.name) + (x.v.src === "cal" ? '<i>¹</i>' : '')).join(", ") + '</div>' : '';
  pop.innerHTML = line("yes", "Ja") + line("maybe", "Vielleicht") + line("no", "Nein") + line("open", "Offen") + (players().some(p => effVote(t, p.id).src === "cal") ? '<div class="pfoot">¹ aus dem Kalender</div>' : '') || "Noch niemand im Team.";
  const r = btn.getBoundingClientRect(); pop.hidden = false;
  const w = pop.offsetWidth; pop.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + "px"; pop.style.top = (r.bottom + window.scrollY + 6) + "px";
}

// ---------- Karte: Klick auf PLZ/Ort öffnet ein Fenster mit Karte und Pin ----------
const BERLIN = [52.5200, 13.4050];
function kmFromBerlin(g){
  const R = 6371, rad = x => x * Math.PI / 180, dLa = rad(g[0] - BERLIN[0]), dLo = rad(g[1] - BERLIN[1]);
  const a = Math.sin(dLa / 2) ** 2 + Math.cos(rad(BERLIN[0])) * Math.cos(rad(g[0])) * Math.sin(dLo / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)));
}
// Koordinaten zur PLZ über OpenStreetMap (Nominatim); einmal gefunden, werden sie am Turnier gespeichert
async function geocode(t){
  if (t.geo) return t.geo;
  const base = "https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=de&accept-language=de";
  const tries = [];
  if (t.plz) tries.push(base + "&postalcode=" + encodeURIComponent(t.plz));
  if (t.city) tries.push(base + "&q=" + encodeURIComponent(((t.plz || "") + " " + t.city).trim()));
  for (const u of tries){
    try { const j = await (await fetch(u, { headers: { Accept: "application/json" } })).json();
      if (j && j[0]){ const g = [+(+j[0].lat).toFixed(5), +(+j[0].lon).toFixed(5)]; const id = t.id; mutate(s => { const x = s.tournaments.find(y => y.id === id); if (x) x.geo = g; }); return g; } } catch (e) {}
  }
  return null;
}
let leafletP = null;
function loadLeaflet(){
  if (window.L) return Promise.resolve(window.L);
  if (leafletP) return leafletP;
  leafletP = new Promise((res, rej) => {
    const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"; document.head.appendChild(css);
    const js = document.createElement("script"); js.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    js.onload = () => window.L ? res(window.L) : rej(new Error("Leaflet fehlt")); js.onerror = () => { leafletP = null; rej(new Error("Karte konnte nicht geladen werden")); };
    document.head.appendChild(js);
  });
  return leafletP;
}
const PIN_SVG = '<svg viewBox="0 0 32 44" width="32" height="44" aria-hidden="true"><path d="M16 1C8 1 2 7.2 2 15c0 10.5 14 27 14 27s14-16.5 14-27C30 7.2 24 1 16 1z" fill="#c9a24a" stroke="#1a1408" stroke-width="2"/><circle cx="16" cy="15" r="5.5" fill="#1a1408"/></svg>';
let mapObj = null;
function closeModal(){ const m = document.getElementById("modal"); m.hidden = true; if (mapObj){ mapObj.remove(); mapObj = null; } document.getElementById("modalBox").innerHTML = ""; }
async function openMap(tid){
  const t = state.tournaments.find(x => x.id === tid); if (!t) return;
  const addr = ((t.plz || "") + " " + (t.city || "")).trim(), q = encodeURIComponent(addr + ", Deutschland"), url = tUrl(t);
  const box = document.getElementById("modalBox"), m = document.getElementById("modal");
  box.innerHTML = '<div class="mb-h"><div><h3>' + esc(t.name) + '</h3><div class="mb-sub">' + fmtLong(t.date) + ' · ' + ICO.pin + ' ' + esc(addr) + '<span id="mapKm"></span></div></div><button type="button" class="ib" data-close title="Schließen">' + ICO.x + '</button></div>' +
    '<div class="mapbox" id="mapBox"><div class="map-msg">Karte wird geladen …</div></div>' +
    '<div class="mb-f"><a class="btn ghost" href="https://www.google.com/maps/search/?api=1&query=' + q + '" target="_blank" rel="noopener">In Google Maps öffnen</a>' +
    '<a class="btn ghost" href="https://www.google.com/maps/dir/?api=1&origin=Berlin&destination=' + q + '" target="_blank" rel="noopener">Route ab Berlin</a>' +
    (url ? '<a class="btn" href="' + esc(url) + '" target="_blank" rel="noopener">Zum Turnier ' + ICO.ext + '</a>' : '') + '</div>';
  m.hidden = false;
  const g = await geocode(t), mb = document.getElementById("mapBox"); if (!mb || m.hidden) return;
  if (!g){ mb.innerHTML = '<div class="map-msg">Ort nicht gefunden. Über „In Google Maps öffnen“ geht es trotzdem.</div>'; return; }
  const km = document.getElementById("mapKm"); if (km) km.textContent = " · ca. " + kmFromBerlin(g) + " km Luftlinie von Berlin";
  try {
    const L = await loadLeaflet(); if (m.hidden) return;
    mb.innerHTML = ""; mapObj = L.map(mb, { zoomControl: true, scrollWheelZoom: true }).setView(g, 7);
    // Dunkle Esri-Karte (ohne API-Key) plus Ortsnamen; den Messington gibt ein CSS-Filter
    const esri = n => "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/" + n + "/MapServer/tile/{z}/{y}/{x}";
    L.tileLayer(esri("World_Dark_Gray_Base"), { maxZoom: 16, attribution: 'Karte &copy; Esri, HERE, Garmin, &copy; OpenStreetMap' }).addTo(mapObj);
    L.tileLayer(esri("World_Dark_Gray_Reference"), { maxZoom: 16 }).addTo(mapObj);
    L.marker(g, { icon: L.divIcon({ className: "gpin", html: PIN_SVG, iconSize: [32, 44], iconAnchor: [16, 43] }), title: t.name }).addTo(mapObj);
    // Berlin immer mit im Bild: kleiner Punkt, gestrichelte Linie zum Turnierort, Ausschnitt passend auf beide
    L.marker(BERLIN, { icon: L.divIcon({ className: "bpin", html: '<span></span><b>Berlin</b>', iconSize: [12, 12], iconAnchor: [6, 6] }), title: "Berlin", keyboard: false }).addTo(mapObj);
    L.polyline([BERLIN, g], { color: "#e0bd66", weight: 2, opacity: .8, dashArray: "6 7" }).addTo(mapObj);
    const fit = () => { if (!mapObj) return; mapObj.invalidateSize(); mapObj.fitBounds(L.latLngBounds([BERLIN, g]), { padding: [60, 60], maxZoom: 9 }); };
    fit(); setTimeout(fit, 60);
  } catch (e) {
    // Ersatz ohne Bibliothek: OpenStreetMap-Karte als eingebettete Seite
    const d = .06;
    mb.innerHTML = '<iframe class="map-frame" title="Karte" src="https://www.openstreetmap.org/export/embed.html?bbox=' + (g[1] - d * 1.6) + '%2C' + (g[0] - d) + '%2C' + (g[1] + d * 1.6) + '%2C' + (g[0] + d) + '&layer=mapnik&marker=' + g[0] + '%2C' + g[1] + '"></iframe>';
  }
}

// ---------- Kalender ----------
const CALS = { y: 0, m: 0, who: "", team: false, pop: null };
(function(){ const d = new Date(); CALS.y = d.getFullYear(); CALS.m = d.getMonth(); })();
function renderCalendar(){
  const me = getMe(); if (!CALS.who || !playerById(CALS.who)) CALS.who = me || (players()[0] || {}).id || "";
  const p = playerById(CALS.who);
  let h = '<section class="hero"><div><h1>Kalender</h1><p class="lead">Trag ein, wann du kannst oder nicht kannst. Bei Turnieren an diesen Tagen wird das automatisch übernommen, solange du nicht selbst abstimmst.</p></div></section>';
  if (!players().length) return h + '<div class="note">Noch keine Spieler:innen angelegt. <a href="#manage">Verwaltung</a></div>';
  h += '<div class="calbar"><div class="calnav"><button type="button" class="ib" data-cm="-1">' + ICO.left + '</button><b>' + MONTHS[CALS.m] + ' ' + CALS.y + '</b><button type="button" class="ib" data-cm="1">' + ICO.right + '</button><button type="button" class="linkbtn" data-cm="0">Heute</button></div>' +
    '<div class="seg"><button type="button" class="' + (!CALS.team ? "on" : "") + '" data-cteam="0">Person</button><button type="button" class="' + (CALS.team ? "on" : "") + '" data-cteam="1">Ganzes Team</button></div>' +
    (!CALS.team ? '<select id="calWho">' + players().map(x => '<option value="' + x.id + '"' + (x.id === CALS.who ? " selected" : "") + '>' + esc(x.name) + (x.id === me ? " (ich)" : "") + '</option>').join("") + '</select>' : '') + '</div>';
  if (!me) h += '<div class="note">Du bist nicht angemeldet: Der Kalender ist nur zum Ansehen. Oben rechts über das Konto-Symbol anmelden.</div>';
  else if (!CALS.team && CALS.who !== me) h += '<div class="note">Du siehst den Kalender von ' + esc((p || {}).name || "") + '. Ändern kannst du nur deinen eigenen.</div>';
  h += '<p class="calhelp">Mit der Maus über einen Tag fahren (am Handy antippen): dort ' + (CALS.team ? 'siehst du, wer kann, und stimmst für die Turniere ab.' : 'setzt du <span class="lg lg-free">kann</span> / <span class="lg lg-block">kann nicht</span> und stimmst direkt für die Turniere des Tages ab. Für Urlaub o. Ä. unten einen Zeitraum eintragen.') + '</p>';
  const first = new Date(CALS.y, CALS.m, 1), start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
  const tByDay = {}; visibleTournaments().forEach(t => { (tByDay[t.date] = tByDay[t.date] || []).push(t); });
  h += '<div class="cal"><div class="cal-wd">' + ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map(x => '<span>' + x + '</span>').join("") + '</div><div class="cal-grid">';
  for (let i = 0; i < 42; i++){
    const d = new Date(start); d.setDate(start.getDate() + i); const ds = iso(d), inM = d.getMonth() === CALS.m;
    if (i === 35 && !inM) break;
    const ts = tByDay[ds] || [];
    let cls = "cd" + (inM ? "" : " out") + (ds === today() ? " today" : "") + (d.getDay() % 6 === 0 ? " we" : "");
    let inner = '<span class="cdn">' + d.getDate() + '</span>';
    if (!CALS.team && p){ const c = calStatus(p.id, ds); if (c){ cls += c.st === "yes" ? " free" : " block"; if (c.item.note) inner += '<span class="cnote">' + esc(c.item.note) + '</span>'; } }
    if (CALS.team){ inner += '<span class="cteam">' + players().map(x => { const c = calStatus(x.id, ds); return c ? '<i class="' + (c.st === "yes" ? "f" : "b") + '" title="' + esc(x.name + ": " + (c.st === "yes" ? "kann" : "kann nicht") + (c.item.note ? " (" + c.item.note + ")" : "")) + '">' + esc((x.name || "?").slice(0, 2)) + '</i>' : ''; }).join("") + '</span>'; }
    if (ts.length) inner += '<span class="cts">' + ts.slice(0, 2).map(t => { const y = tally(t).yes.length; return '<span class="ct' + (y ? " y" : "") + '" title="' + esc(t.name + " · " + t.city + (y ? " · " + y + "× Ja" : "")) + '">' + esc(t.name) + '</span>'; }).join("") + (ts.length > 2 ? '<span class="ct more">+' + (ts.length - 2) + ' weitere</span>' : '') + '</span>';
    h += '<div class="' + cls + (CALS.pop === ds ? " hot" : "") + '" data-day="' + ds + '" tabindex="0">' + inner + '</div>';
  }
  h += '</div></div>';
  if (!CALS.team && p && p.id === me){
    const items = (state.cal[p.id] || []).slice().sort((a, b) => a.start.localeCompare(b.start));
    h += '<div class="card calform"><h3>Zeitraum eintragen</h3><div class="row">' +
      '<label>Von<input type="date" id="cfFrom"></label><label>Bis<input type="date" id="cfTo"></label>' +
      '<label>Art<select id="cfType"><option value="block">kann nicht</option><option value="free">kann</option></select></label>' +
      '<label class="grow">Notiz<input type="text" id="cfNote" placeholder="z. B. Urlaub" maxlength="40"></label>' +
      '<button type="button" class="btn" id="cfAdd">' + ICO.plus + ' Eintragen</button></div>';
    const fut = items.filter(i => (i.end || i.start) >= today());
    h += fut.length ? '<div class="clist">' + fut.map(i => '<div class="ci ' + (i.type === "free" ? "free" : "block") + '"><b>' + (i.type === "free" ? "kann" : "kann nicht") + '</b><span>' + fmtLong(i.start) + ((i.end && i.end !== i.start) ? " – " + fmtLong(i.end) : "") + '</span><span class="cin">' + esc(i.note || "") + '</span><button type="button" class="ib" data-cdel="' + i.id + '" title="Löschen">' + ICO.x + '</button></div>').join("") + '</div>'
      : '<p class="empty">Noch keine anstehenden Einträge.</p>';
    h += '</div>';
  }
  return h;
}
// Tagesfenster im Kalender: Verfügbarkeit setzen und für die Turniere des Tages abstimmen
function calPopHtml(ds){
  const me = getMe(), who = CALS.team ? me : CALS.who, p = playerById(who), ts = visibleTournaments().filter(t => t.date === ds);
  const edit = !!me && who === me;   // ändern nur für sich selbst, andere nur ansehen
  let h = '<div class="cp-h">' + fmtLong(ds) + '</div>';
  if (!CALS.team && p && !edit){
    const c = calStatus(p.id, ds);
    h += '<div class="cp-sec"><span class="cp-l">' + esc(p.name) + '</span>' + (c ? '<span class="cp-tp ' + (c.st === "yes" ? "f" : "b") + '">' + (c.st === "yes" ? "kann" : "kann nicht") + (c.item.note ? " · " + esc(c.item.note) : "") + '</span>' : '<span class="mut">nichts eingetragen</span>') + '</div>';
  }
  if (!CALS.team && p && edit){
    const c = calStatus(p.id, ds), single = (state.cal[p.id] || []).find(i => i.start === ds && (i.end || i.start) === ds);
    const cur = single ? single.type : "";
    h += '<div class="cp-sec"><span class="cp-l">' + (who === getMe() ? "Ich" : esc(p.name)) + '</span><div class="cp-av">' +
      [["free", "kann"], ["block", "kann nicht"], ["", "leer"]].map(x => '<button type="button" class="cpb cp-' + (x[0] || "none") + (cur === x[0] ? " on" : "") + '" data-cset="' + x[0] + '" data-pid="' + p.id + '" data-ds="' + ds + '">' + x[1] + '</button>').join("") + '</div>' +
      (!single && c ? '<div class="cp-note">aus Zeitraum: ' + (c.st === "yes" ? "kann" : "kann nicht") + (c.item.note ? " (" + esc(c.item.note) + ")" : "") + '</div>' : '') + '</div>';
  }
  if (CALS.team){
    const rows = players().map(x => { const c = calStatus(x.id, ds); return c ? '<span class="cp-tp ' + (c.st === "yes" ? "f" : "b") + '">' + esc(x.name) + '</span>' : ''; }).join("");
    h += '<div class="cp-sec">' + (rows || '<span class="mut">Niemand hat etwas eingetragen.</span>') + '</div>';
  }
  if (ts.length){
    h += ts.map(t => { const v = p ? effVote(t, p.id) : { st: "" }, tl = tally(t);
      return '<div class="cp-t"><div class="cp-tn"><b>' + esc(t.name) + '</b><span>' + esc(t.city || "") + ' · ' + tl.yes.length + '× Ja' + (t.cancelled ? ' · abgesagt' : '') + '</span></div>' +
        (p && edit ? '<div class="vote">' + ["yes", "maybe", "no"].map(k => '<button type="button" class="vb vb-' + k + (v.st === k ? (v.src === "cal" ? " on cal" : " on") : "") + '" data-vote="' + k + '" data-t="' + t.id + '" data-pid="' + p.id + '" title="' + ST[k] + '">' + ICO[k] + '</button>').join("") + '</div>' : '') + '</div>'; }).join("");
  } else h += '<div class="cp-sec mut">Kein Turnier an diesem Tag.</div>';
  if (!me) h += '<div class="cp-sec mut">Oben rechts anmelden, um einzutragen und abzustimmen.</div>';
  else if (!edit) h += '<div class="cp-sec mut">Du siehst den Kalender von ' + esc(p ? p.name : "") + '. Ändern kann jede Person nur ihren eigenen.</div>';
  return h;
}
let calHideT = null, calSwitchT = null;
// Mausspur der letzten ~120 ms: zeigt die Bewegung auf das offene Fenster?
const calTrail = [];
document.addEventListener("mousemove", e => { const t = performance.now(); calTrail.push([e.clientX, e.clientY, t]); while (calTrail.length > 2 && t - calTrail[0][2] > 120) calTrail.shift(); }, { passive: true });
function calAiming(){
  const pop = document.getElementById("calPop"); if (!pop || pop.hidden || calTrail.length < 2) return false;
  const a = calTrail[0], b = calTrail[calTrail.length - 1], dx = b[0] - a[0], dy = b[1] - a[1];
  if (Math.hypot(dx, dy) < 3) return false;
  const r = pop.getBoundingClientRect();
  // Strahl von der aktuellen Position in Bewegungsrichtung: trifft er das Fenster (innerhalb von 400 px)?
  for (let k = 1; k <= 20; k++){ const x = b[0] + dx / Math.hypot(dx, dy) * k * 20, y = b[1] + dy / Math.hypot(dx, dy) * k * 20;
    if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return true; }
  return false;
}
function showCalPop(ds){
  const cell = document.querySelector('.cd[data-day="' + ds + '"]'), pop = document.getElementById("calPop"); if (!cell || !pop) return;
  clearTimeout(calHideT); CALS.pop = ds;
  document.querySelectorAll(".cd.hot").forEach(x => x.classList.remove("hot")); cell.classList.add("hot");
  pop.innerHTML = calPopHtml(ds); pop.hidden = false;
  const r = cell.getBoundingClientRect(), w = pop.offsetWidth, hh = pop.offsetHeight;
  let x = r.right - 2; if (x + w > window.innerWidth - 8) x = r.left - w + 2; if (x < 8) x = Math.max(8, Math.min(window.innerWidth - w - 8, r.left));
  let y = r.top; if (y + hh > window.innerHeight - 8) y = Math.max(8, window.innerHeight - hh - 8);
  pop.style.left = x + "px"; pop.style.top = y + "px";
}
function hideCalPop(now){
  clearTimeout(calHideT);
  const go = () => { CALS.pop = null; const pop = document.getElementById("calPop"); if (pop) pop.hidden = true; document.querySelectorAll(".cd.hot").forEach(x => x.classList.remove("hot")); };
  if (now) go(); else calHideT = setTimeout(go, 180);
}
function calSetDay(pid, ds, type){
  mutate(s => {
    const list = s.cal[pid] = (s.cal[pid] || []).filter(x => !(x.start === ds && (x.end || x.start) === ds));
    if (type) list.push({ id: uid("c"), type: type, start: ds, end: ds, note: "" });
  });
}
function calCycleDay(pid, ds){
  mutate(s => {
    const list = s.cal[pid] = s.cal[pid] || [];
    const i = list.findIndex(x => x.start === ds && (x.end || x.start) === ds);
    const cur = i >= 0 ? list[i].type : null;
    if (i >= 0) list.splice(i, 1);
    // Reihenfolge: leer → kann → kann nicht → leer (liegt ein Zeitraum darunter, geht es danach wieder auf ihn zurück)
    const next = cur === null ? "free" : cur === "free" ? "block" : null;
    if (next) list.push({ id: uid("c"), type: next, start: ds, end: ds, note: "" });
  });
}

// ---------- Profil ----------
function renderPlayers(){
  const td = today(), me = getMe();
  let h = '<section class="hero"><div><h1>Spieler</h1><p class="lead">' + players().length + ' im Team</p></div></section><div class="pgrid">';
  h += players().map(p => { const n = state.tournaments.filter(t => t.date >= td && effVote(t, p.id).st === "yes").length;
    return '<a class="pcard' + (p.id === me ? " me" : "") + '" href="#player/' + encodeURIComponent(p.id) + '">' + avatar(p, "lg") + '<div><b>' + esc(p.name) + (p.id === me ? ' <span class="tag ok">ich</span>' : '') + '</b><span>' + esc(p.faction || "Fraktion offen") + '</span><span class="mut">' + n + ' Turnier' + (n === 1 ? '' : 'e') + ' zugesagt</span></div></a>'; }).join("");
  return h + '</div>' + (players().length ? '' : '<div class="note">Noch keine Spieler:innen. <a href="#manage">Verwaltung</a></div>');
}
function renderPlayer(id){
  const p = playerById(id); if (!p) return '<div class="note">Profil nicht gefunden.</div>';
  const me = getMe(), all = players(), i = all.findIndex(x => x.id === id);
  const prev = all.length > 1 ? all[(i - 1 + all.length) % all.length] : null, next = all.length > 1 ? all[(i + 1) % all.length] : null;
  const td = today(), mine = state.tournaments.filter(t => t.date >= td).sort((a, b) => a.date.localeCompare(b.date)).map(t => ({ t: t, v: effVote(t, p.id) })).filter(x => x.v.st === "yes" || x.v.st === "maybe");
  let h = '<div class="pnav"><a class="back" href="#players">' + ICO.left + ' Alle Spieler</a><div class="pchips">' +
    all.map(x => '<a class="pchip' + (x.id === id ? " on" : "") + '" href="#player/' + encodeURIComponent(x.id) + '" title="' + esc(x.name) + '">' + avatar(x, "sm") + '<span>' + esc(x.name) + '</span></a>').join("") + '</div>' +
    (prev ? '<div class="pnx"><a class="ib" href="#player/' + encodeURIComponent(prev.id) + '" title="' + esc(prev.name) + '">' + ICO.left + '</a><a class="ib" href="#player/' + encodeURIComponent(next.id) + '" title="' + esc(next.name) + '">' + ICO.right + '</a></div>' : '') + '</div>';
  const own = p.id === me;
  h += '<section class="profile card" data-pid="' + p.id + '">' + (own ? '<label class="avup" title="Profilbild ändern">' + avatar(p, "xl") + '<input type="file" accept="image/*" data-avatar hidden></label>' : avatar(p, "xl")) +
    '<div class="pinfo"><h1>' + esc(p.name) + (own ? ' <span class="tag ok">ich</span>' : '') + '</h1>' +
    (own ? '<input type="text" data-pf="faction" value="' + esc(p.faction || "") + '" placeholder="Fraktion" list="facList2"><datalist id="facList2">' + FACTIONS.map(f => '<option value="' + esc(f) + '">').join("") + '</datalist>' : (p.faction ? '<p class="lead">' + esc(p.faction) + '</p>' : '<p class="lead">Fraktion offen</p>')) + '</div></section>';
  h += '<div class="card"><h3>Zugesagte Turniere</h3>' + (mine.length ? mine.map(x => '<div class="mini"><b>' + fmtDay(x.t.date) + '</b><span>' + esc(x.t.name) + '</span><span class="mut">' + esc(x.t.city || "") + '</span><span class="tag ' + (x.v.st === "yes" ? "ok" : "") + '">' + ST[x.v.st] + '</span></div>').join("") : '<p class="empty">Noch keine Zusagen.</p>') + '</div>';
  h += '<div class="card soon"><h3>Match-History & Armeeliste</h3><p class="empty">Kommt später.</p></div>';
  return h;
}
// ---------- Konto-Menü (wie im UNC-Planer) ----------
const USER_ICO = ico('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>', 2);
function renderMe(){
  const me = playerById(getMe()), btn = document.getElementById("meBtn"), menu = document.getElementById("meMenu");
  btn.innerHTML = me ? avatar(me, "sm") : USER_ICO;
  btn.title = me ? me.name : "Anmelden";
  menu.innerHTML = '<div class="mm-h">' + (me ? esc(me.name) : "Nicht angemeldet") + '</div>' +
    (me ? '<a class="mm-i" href="#player/' + encodeURIComponent(me.id) + '" data-mm>Mein Profil</a><button type="button" class="mm-i" data-logout>Abmelden</button>' : '') +
    '<div class="mm-s">' + (me ? "Nutzer wechseln" : "Wer bist du?") + '</div>' +
    players().map(p => '<button type="button" class="mm-i mm-u' + (me && p.id === me.id ? " on" : "") + '" data-login="' + p.id + '">' + avatar(p, "sm") + '<span>' + esc(p.name) + '</span></button>').join("") +
    (players().length ? '' : '<div class="mm-i mut">Noch keine Spieler:innen.</div>');
}
// ---------- Verwaltung ----------
function renderManage(){
  let h = '<section class="hero"><div><h1>Verwaltung</h1></div></section><div class="mgrid">';
  h += '<div class="card"><h3>Team</h3><p class="mut">TabletopTeamBerlin</p><h4>Spieler:innen</h4>' + state.players.map(p =>
    '<div class="prow' + (p.inactive ? " inactive" : "") + '" data-pid="' + p.id + '">' +
      '<label class="avup" title="Profilbild ändern">' + avatar(p) + '<input type="file" accept="image/*" data-avatar hidden></label>' +
      '<input type="text" data-pf="name" value="' + esc(p.name) + '" placeholder="Name">' +
      '<input type="text" data-pf="faction" value="' + esc(p.faction || "") + '" placeholder="Fraktion" list="facList">' +
      '<a class="ib" href="#player/' + encodeURIComponent(p.id) + '" title="Profil">' + ICO.right + '</a>' +
      '<button type="button" class="linkbtn" data-pinact>' + (p.inactive ? "aktivieren" : "deaktivieren") + '</button>' +
      '<button type="button" class="ib" data-pdel title="Löschen">' + ICO.x + '</button></div>').join("") +
    '<datalist id="facList">' + FACTIONS.map(f => '<option value="' + esc(f) + '">').join("") + '</datalist>' +
    '<button type="button" class="btn" id="addPlayer">' + ICO.plus + ' Spieler:in hinzufügen</button></div>';
  const own = state.tournaments.filter(t => t.src !== "t3").sort((a, b) => a.date.localeCompare(b.date));
  h += '<div class="card"><h3>Turniere</h3><p class="mut">Die Liste von tabletopturniere.de ist eingebaut (Stand ' + SEED_AT + ').</p>' +
    '<h4>Eigenen Termin hinzufügen</h4><div class="row"><label>Datum<input type="date" id="ntDate"></label><label class="grow">Name<input type="text" id="ntName"></label></div>' +
    '<div class="row"><label class="grow">Ort<input type="text" id="ntCity" placeholder="z. B. 10115 Berlin"></label><label class="grow">Link<input type="text" id="ntUrl" placeholder="optional"></label><button type="button" class="btn" id="ntAdd">' + ICO.plus + ' Hinzufügen</button></div>' +
    (own.length ? own.map(t => '<div class="mini"><b>' + fmtDay(t.date) + '</b><span>' + esc(t.name) + '</span><span class="mut">' + esc(t.city || "") + '</span><button type="button" class="ib" data-tdel="' + t.id + '" title="Löschen">' + ICO.x + '</button></div>').join("") : '') +
    '<h4>Liste aktualisieren</h4><p class="mut">Auf <a href="https://www.tabletopturniere.de/overview?gid=142" target="_blank" rel="noopener">tabletopturniere.de</a> die Tabelle markieren, kopieren und hier einfügen. Neue Turniere kommen dazu, bekannte werden aktualisiert.</p>' +
    '<textarea id="pasteT3" rows="4" placeholder="12.12.26	N³ Cup V - Warhammer Age of Sigmar	90411 Nürnberg	34/30"></textarea><button type="button" class="btn" id="pasteGo">Einlesen</button><span class="mut" id="pasteMsg"></span>' +
    '</div>';
  h += '<div class="card"><h3>Daten</h3><p class="mut">' + (CLOUD ? 'Gespeichert in der Team-Datenbank (Firebase), jeden Tag wird automatisch eine Sicherung angelegt. Export als zusätzliche Sicherung.' : 'Ohne Firebase liegt alles nur in diesem Browser. Zum Sichern oder Weitergeben exportieren und auf dem anderen Gerät importieren.') + '</p>' +
    '<div class="row"><button type="button" class="btn" id="expBtn">Exportieren</button><label class="btn">Importieren<input type="file" accept="application/json,.json" id="impFile" hidden></label></div></div>';
  return h + '</div>';
}
// Kopierte T³-Tabelle einlesen: Zeilen "TT.MM.JJ <Tab> Name <Tab> PLZ Ort <Tab> x/y | abgesagt"
function parseT3(txt){
  const out = [];
  String(txt || "").split(/\r?\n/).forEach(line => {
    const m = /^\s*(\d{2})\.(\d{2})\.(\d{2,4})\s+(.+?)\s+(\d{5})\s+(.+?)\s+(\d+\/\d+|abgesagt)\s*$/.exec(line.replace(/\t/g, "  "));
    if (!m) return;
    const y = m[3].length === 2 ? "20" + m[3] : m[3];
    out.push({ date: y + "-" + m[2] + "-" + m[1], name: m[4].trim(), plz: m[5], city: m[6].trim(), slots: m[7] === "abgesagt" ? "" : m[7], cancelled: m[7] === "abgesagt" });
  });
  return out;
}

// ---------- Rendern & Routing ----------
function route(){ const h = location.hash || ""; const m = /^#player\/(.+)$/.exec(h); if (m) return { v: "player", id: decodeURIComponent(m[1]) }; if (h === "#players") return { v: "players" }; if (h === "#calendar") return { v: "calendar" }; if (h === "#manage") return { v: "manage" }; return { v: "main" }; }
function render(){
  if (!state){ document.getElementById("view").innerHTML = '<p class="empty">Lade Team-Daten …</p>'; return; }
  const r = route(), el = document.getElementById("view"), y = window.scrollY;
  document.querySelectorAll("[data-nav]").forEach(a => a.classList.toggle("on", a.dataset.nav === r.v));
  document.querySelectorAll("[data-nav]").forEach(a => { if (a.dataset.nav === "players" && r.v === "player") a.classList.add("on"); });
  renderMe();
  el.innerHTML = r.v === "calendar" ? renderCalendar() : r.v === "manage" ? renderManage() : r.v === "player" ? renderPlayer(r.id) : r.v === "players" ? renderPlayers() : renderMain();
  if (r.v === "calendar" && CALS.pop) showCalPop(CALS.pop); else { const cp = document.getElementById("calPop"); if (cp) cp.hidden = true; }
  window.scrollTo(0, y);
}
window.addEventListener("hashchange", () => { UIS.open = null; render(); window.scrollTo(0, 0); });
const meWrap = document.getElementById("meWrap");
document.getElementById("meBtn").addEventListener("click", e => { e.stopPropagation(); meWrap.classList.toggle("open"); });
document.addEventListener("click", e => { if (!meWrap.contains(e.target)) meWrap.classList.remove("open"); });

document.addEventListener("click", e => {
  const g = s => e.target.closest(s);
  let b;
  if ((b = g("[data-login]"))){ localStorage.setItem(ME_KEY, b.dataset.login); CALS.who = b.dataset.login; meWrap.classList.remove("open"); render(); return; }
  if (g("[data-logout]")){ localStorage.removeItem(ME_KEY); CALS.who = ""; hideCalPop(true); meWrap.classList.remove("open"); render(); return; }
  if (g("[data-mm]")){ meWrap.classList.remove("open"); return; }
  if ((b = g("[data-vote]"))){ const me = getMe(); if (me) setVote(b.dataset.t, me, b.dataset.vote); return; }
  if ((b = g("[data-cset]"))){ const me = getMe(); if (me && b.dataset.pid === me) calSetDay(me, b.dataset.ds, b.dataset.cset); return; }
  if ((b = g("[data-map]"))){ openMap(b.dataset.map); return; }
  if (g("[data-close]") || e.target.id === "modal"){ closeModal(); return; }
  if ((b = g("[data-row]")) && !g("button,a,input,select,label")){ UIS.open = UIS.open === b.dataset.row ? null : b.dataset.row; document.getElementById("pop").hidden = true; render(); return; }
  if ((b = g("[data-team]"))){ UIS.open = UIS.open === b.dataset.team ? null : b.dataset.team; document.getElementById("pop").hidden = true; render(); return; }
  if (g("[data-past]")){ UIS.showPast = !UIS.showPast; render(); return; }
  if ((b = g("[data-cm]"))){ const k = +b.dataset.cm; if (!k){ const d = new Date(); CALS.y = d.getFullYear(); CALS.m = d.getMonth(); } else { CALS.m += k; if (CALS.m < 0){ CALS.m = 11; CALS.y--; } if (CALS.m > 11){ CALS.m = 0; CALS.y++; } } render(); return; }
  if ((b = g("[data-cteam]"))){ CALS.team = b.dataset.cteam === "1"; render(); return; }
  if ((b = g("[data-day]"))){ if (CALS.pop === b.dataset.day && !matchMedia("(hover: hover)").matches) hideCalPop(true); else showCalPop(b.dataset.day); return; }
  if (CALS.pop && !g("#calPop")) hideCalPop(true);
  if ((b = g("[data-cdel]"))){ if (CALS.who !== getMe()) return; const id = b.dataset.cdel; mutate(s => { s.cal[CALS.who] = (s.cal[CALS.who] || []).filter(x => x.id !== id); }); return; }
  if (g("#cfAdd")){ if (!getMe() || CALS.who !== getMe()) return;
    const f = document.getElementById("cfFrom").value, t = document.getElementById("cfTo").value || f;
    if (!f){ alert("Bitte ein Startdatum wählen."); return; }
    const a = f <= t ? f : t, z = f <= t ? t : f;
    mutate(s => { (s.cal[CALS.who] = s.cal[CALS.who] || []).push({ id: uid("c"), type: document.getElementById("cfType").value, start: a, end: z, note: document.getElementById("cfNote").value.trim() }); });
    return;
  }
  if (g("#addPlayer")){ mutate(s => { s.players.push({ id: uid("p"), name: "Neue Person " + (s.players.length + 1), faction: "" }); }); return; }
  if ((b = g("[data-pinact]"))){ const id = b.closest("[data-pid]").dataset.pid; mutate(s => { const p = s.players.find(x => x.id === id); p.inactive = !p.inactive; }); return; }
  if ((b = g("[data-pdel]"))){ const id = b.closest("[data-pid]").dataset.pid, p = playerById(id); if (!confirm((p.name || "Person") + " mit allen Abstimmungen und Kalendereinträgen löschen?")) return;
    mutate(s => { s.players = s.players.filter(x => x.id !== id); delete s.cal[id]; Object.keys(s.votes).forEach(k => delete s.votes[k][id]); }); return; }
  if (g("#ntAdd")){
    const d = document.getElementById("ntDate").value, n = document.getElementById("ntName").value.trim(); if (!d || !n){ alert("Bitte Datum und Name eintragen."); return; }
    const c = document.getElementById("ntCity").value.trim(), m = /^(\d{5})\s+(.*)$/.exec(c);
    mutate(s => { s.tournaments.push({ id: uid("t"), src: "own", date: d, name: n, plz: m ? m[1] : "", city: m ? m[2] : c, url: document.getElementById("ntUrl").value.trim() }); });
    return;
  }
  if ((b = g("[data-tdel]"))){ if (!confirm("Termin löschen?")) return; const id = b.dataset.tdel; mutate(s => { s.tournaments = s.tournaments.filter(x => x.id !== id); delete s.votes[id]; }); return; }
  if (g("#pasteGo")){
    const rows = parseT3(document.getElementById("pasteT3").value);
    if (!rows.length){ document.getElementById("pasteMsg").textContent = " Keine Turnierzeilen erkannt."; return; }
    let nw = 0, up = 0;
    mutate(s => { rows.forEach(r => {
      const t = s.tournaments.find(x => x.date === r.date && x.name.toLowerCase() === r.name.toLowerCase());
      if (t){ Object.assign(t, { plz: r.plz, city: r.city, slots: r.slots }); if (r.cancelled) t.cancelled = 1; else delete t.cancelled; up++; }
      else { s.tournaments.push(Object.assign({ id: uid("t"), src: "paste" }, r, { cancelled: r.cancelled ? 1 : undefined })); nw++; }
    }); });
    setTimeout(() => { const m = document.getElementById("pasteMsg"); if (m) m.textContent = " " + nw + " neu, " + up + " aktualisiert."; }, 0);
    return;
  }
  if (g("#expBtn")){
    const blob = new Blob([JSON.stringify(state, null, 1)], { type: "application/json" }), a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "ttb-turnierplaner-" + today() + ".json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); return;
  }
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && !document.getElementById("modal").hidden) closeModal(); });
document.addEventListener("change", e => {
  const t = e.target;
  if (t.id === "fCancel" || t.id === "fYes" || t.id === "fNear"){ const k = { fCancel: "hideCancelled", fYes: "onlyYes", fNear: "onlyNear" }[t.id]; prefs[k] = t.checked; savePrefs(); render(); return; }
  if (t.id === "calWho"){ CALS.who = t.value; render(); return; }
  if (t.dataset.pf){ const id = t.closest("[data-pid]").dataset.pid; mutate(s => { s.players.find(x => x.id === id)[t.dataset.pf] = t.value.trim(); }); return; }
  if (t.hasAttribute("data-avatar") && t.files[0]){
    const id = t.closest("[data-pid]").dataset.pid, fr = new FileReader();
    fr.onload = () => { const img = new Image(); img.onload = () => { const c = document.createElement("canvas"), z = 96; c.width = c.height = z; const k = Math.min(img.width, img.height);
      c.getContext("2d").drawImage(img, (img.width - k) / 2, (img.height - k) / 2, k, k, 0, 0, z, z); mutate(s => { s.players.find(x => x.id === id).avatar = c.toDataURL("image/jpeg", .85); }); }; img.src = fr.result; };
    fr.readAsDataURL(t.files[0]); return;
  }
  if (t.id === "impFile" && t.files[0]){
    const fr = new FileReader(); fr.onload = () => { try { const s = JSON.parse(fr.result); if (!s || !Array.isArray(s.players) || !Array.isArray(s.tournaments)) throw new Error("Datei passt nicht.");
      if (!confirm("Alle Daten durch die Datei ersetzen?")) return; const ns = Object.assign(defaultState(), s); delete ns.prefs; mergeSeed(ns);
      if (CLOUD) mutate(cur => { Object.keys(cur).forEach(k => delete cur[k]); Object.assign(cur, JSON.parse(JSON.stringify(ns))); }); else { state = ns; save(); render(); } } catch (err) { alert("Import fehlgeschlagen: " + err.message); } };
    fr.readAsText(t.files[0]);
  }
});
document.addEventListener("mouseover", e => {
  if (!e.target.closest || !matchMedia("(hover: hover)").matches) return;
  const d = e.target.closest(".cd[data-day]"), cp = e.target.closest("#calPop");
  // Wechsel sofort – nur wenn die Maus gerade auf das offene Fenster zusteuert, kurz abwarten (wie bei Menüs üblich)
  if (d){
    clearTimeout(calHideT); clearTimeout(calSwitchT);
    if (CALS.pop !== d.dataset.day){ const ds = d.dataset.day; if (!CALS.pop || !calAiming()) showCalPop(ds); else calSwitchT = setTimeout(() => { if (!calAiming()) showCalPop(ds); else calSwitchT = setTimeout(() => showCalPop(ds), 120); }, 90); }
  }
  else if (cp){ clearTimeout(calHideT); clearTimeout(calSwitchT); }
  else if (CALS.pop){ clearTimeout(calSwitchT); hideCalPop(); }
});
document.addEventListener("mouseover", e => { const b = e.target.closest && e.target.closest("[data-team]"); if (b && matchMedia("(hover: hover)").matches) popFor(b); });
document.addEventListener("mouseout", e => { const b = e.target.closest && e.target.closest("[data-team]"); if (b && !b.contains(e.relatedTarget)) document.getElementById("pop").hidden = true; });
// ---------- Start ----------
if (!CLOUD){ save(); render(); }
else {
  render();
  firebase.initializeApp(FIREBASE_CONFIG);
  fsDb = firebase.firestore(); dbRef = fsDb.collection("ttb").doc("state");
  setSync("verbinde …");
  firebase.auth().signInAnonymously().then(() => {
    let created = false, backedUp = false;
    dbRef.onSnapshot(snap => {
      if (snap.exists){
        const s = Object.assign(defaultState(), snap.data()); delete s.prefs;
        const before = JSON.stringify(s.tournaments); mergeSeed(s);
        state = s; render(); setSync("");
        // neue Turniere aus der eingebauten Liste einmalig in die Datenbank übernehmen
        if (JSON.stringify(s.tournaments) !== before) mutate(cur => mergeSeed(cur));
        if (!backedUp){ backedUp = true; dailyBackup(); }
      } else if (!snap.metadata.fromCache && !created){
        // Nur anlegen, wenn der Server sicher sagt, dass es noch nichts gibt – niemals einen vorhandenen Stand überschreiben
        created = true; const seed = defaultState(); mergeSeed(seed);
        fsDb.runTransaction(async tx => { const cur = await tx.get(dbRef); if (!cur.exists) tx.set(dbRef, JSON.parse(JSON.stringify(seed))); }).catch(e => setSync("Anlegen fehlgeschlagen: " + (e.code || e.message)));
      }
    }, e => setSync("Keine Verbindung zur Datenbank: " + (e.code || e.message)));
  }).catch(e => setSync("Anmeldung fehlgeschlagen: " + (e.code || e.message) + " (Anonyme Anmeldung in Firebase aktiviert?)"));
}
// Tägliche Sicherung (einmal pro Tag, wird nie überschrieben): ttb/backup_JJJJ-MM-TT
async function dailyBackup(){
  try {
    if (!state || !state.players.length) return;
    const ref = fsDb.collection("ttb").doc("backup_" + today());
    if ((await ref.get()).exists) return;
    await ref.set({ at: Date.now(), data: JSON.stringify(state) });
  } catch (e) { console.warn("Sicherung übersprungen", e); }
}
})();
