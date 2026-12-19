/**
 * sim-core.js
 * Lädt den echten Spielcode aus der HTML-Datei in einen Node-VM-Kontext.
 * Browser-APIs werden als Stubs bereitgestellt.
 * Einmalig laden, dann wiederverwendbar.
 */
'use strict';
const fs   = require('fs');
const vm   = require('vm');
const path = require('path');

// ── Browser-Stubs ─────────────────────────────────────────────────────────
function makeFakeElement() {
    return new Proxy({}, {
        get(_, k) {
            if (k === 'style')     return new Proxy({}, { get:(_, sk) => typeof sk === 'symbol' ? undefined : () => {}, set:()=>true });
            if (k === 'classList') return { add:()=>{}, remove:()=>{}, toggle:()=>{}, contains:()=>false };
            if (k === 'dataset')   return {};
            if (['innerHTML','textContent','value','src','href','className','id'].includes(k)) return '';
            if (k === 'querySelectorAll') return ()=>[];
            if (k === 'querySelector')   return ()=>null;
            if (k === 'children')        return [];
            if (k === 'childNodes')      return [];
            if (k === 'offsetWidth')     return 800;
            return ()=>{};
        },
        set() { return true; }
    });
}

function createBrowserStubs() {
    const storage = {};
    const localStorage = {
        getItem:    (k)    => storage[k] ?? null,
        setItem:    (k, v) => { storage[k] = String(v); },
        removeItem: (k)    => { delete storage[k]; },
    };

    const fakeEl = makeFakeElement();
    const document = {
        getElementById:      ()  => makeFakeElement(),
        querySelector:       ()  => makeFakeElement(),   // null würde .addEventListener() crashen
        querySelectorAll:    ()  => [],
        addEventListener:    ()  => {},   // verhindert DOMContentLoaded
        createElement:       ()  => makeFakeElement(),
        createElementNS:     ()  => makeFakeElement(),
        body:  fakeEl,
        head:  fakeEl,
        documentElement: fakeEl,
        URL:      '',
        location: { href: '', search: '', hash: '', pathname: '/' },
        readyState: 'complete',
    };

    const window = {
        addEventListener:    ()  => {},
        removeEventListener: ()  => {},
        localStorage,
        location: { href: '', search: '' },
        innerWidth:  1280,
        innerHeight: 800,
        history: { pushState: ()=>{} },
        matchMedia: ()=> ({ matches: false, addListener: ()=>{} }),
        requestAnimationFrame: (fn) => {},
    };

    // Spielcode-Logs unterdrücken (nur Fehler durchlassen)
    const silentConsole = {
        log:   ()=>{},
        warn:  ()=>{},
        info:  ()=>{},
        error: (...a) => console.error(...a),
        group: ()=>{}, groupEnd: ()=>{}, groupCollapsed: ()=>{},
        table: ()=>{}, time: ()=>{}, timeEnd: ()=>{},
    };

    return {
        document, window, localStorage, console: silentConsole,
        Math, JSON, Date, Array, Object, String, Number, Boolean, RegExp,
        parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent,
        setTimeout: ()=>{}, setInterval: ()=>{}, clearTimeout: ()=>{}, clearInterval: ()=>{},
        alert: ()=>{}, confirm: ()=>true, prompt: ()=>null,
        fetch: ()=> Promise.resolve({ ok: true, json: ()=>Promise.resolve({}) }),
        Promise,
        IntersectionObserver: class { observe(){} unobserve(){} disconnect(){} },
        MutationObserver:     class { observe(){} disconnect(){} },
        structuredClone, performance: { now: ()=> Date.now() },
        navigator: { userAgent: 'Node.js', platform: 'Win32', language: 'de', onLine: true },
        location:  { href: '', search: '', hash: '', pathname: '/', hostname: 'localhost', protocol: 'http:', assign: ()=>{}, replace: ()=>{} },
        // Wird vom Skript befüllt:
        GAME_STATE: undefined,
    };
}

// ── HTML-Skript laden ─────────────────────────────────────────────────────
function findHtmlFile() {
    const dir = path.join(__dirname, '..');
    // Monolith bevorzugen (hat data/*.js inline) – index.html nutzt externe <script src>
    const files = fs.readdirSync(dir).filter(f => /^f1-rpg-v[\d.]+\.html$/.test(f)).sort();
    if (files.length) return path.join(dir, files[files.length - 1]);
    // Fallback: index.html (nur wenn kein Monolith vorhanden)
    const idx = path.join(dir, 'index.html');
    if (fs.existsSync(idx)) return idx;
    throw new Error('Keine f1-rpg-v*.html Datei gefunden!');
}

// Baut den Monolith-Quelltext in-memory aus index.html + data/*.js (wie manage-v),
// ohne eine Datei zu schreiben. Für MC-Tests gegen UNCOMMITTETE index.html-Änderungen.
// Aktivierung via Env SIMCORE_FROM_INDEX=1.
function buildSourceFromIndex() {
    const dir = path.join(__dirname, '..');
    let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
    // === LISTE AUS index.html LESEN, NICHT PFLEGEN (v0.9.16.14) ===
    // Hier stand eine HANDGEPFLEGTE Liste mit dem Hinweis „muss mit $DataFiles in
    // manage-v.ps1 uebereinstimmen". Genau das ging schief: `data/home-only.js` kam in
    // v0.9.16.6 dazu, wurde in index.html und manage-v.ps1 eingetragen — und hier
    // vergessen. Folge: HOME_ONLY_CONSTRUCTORS und HOME_ONLY_DRIVERS waren in ALLEN
    // sim-core-Tests undefiniert, also auch in den Messungen, mit denen die Abnahme
    // lief. Ein Fix konnte dadurch im Spiel wirken und im Test unsichtbar bleiben.
    //
    // Jetzt sind die `<script src="data/…">`-Tags von index.html die Quelle der
    // Wahrheit — dieselbe, aus der auch der Browser laedt. Eine neue Datendatei muss
    // damit nur noch an ZWEI Stellen eingetragen werden (index.html + manage-v.ps1),
    // und dieser Pfad zieht automatisch nach.
    const tags = [...html.matchAll(/^[ \t]*<script src="(data\/[^"]+\.js)"><\/script>[ \t]*$/gm)];
    if (!tags.length) throw new Error('sim-core: keine <script src="data/..."> in index.html gefunden');
    for (const m of tags) {
        const js = fs.readFileSync(path.join(dir, m[1]), 'utf8');
        html = html.replace(m[0], `    <script>\n${js}\n    </script>`);
    }
    return html;
}

let _cachedCtx = null;

function getContext() {
    if (_cachedCtx) return _cachedCtx;

    let html;
    if (process.env.SIMCORE_FROM_INDEX === '1') {
        console.log('[sim-core] Lade: index.html + data/*.js (in-memory inlined, uncommittet) ...');
        html = buildSourceFromIndex();
    } else {
        const htmlPath = findHtmlFile();
        console.log(`[sim-core] Lade: ${path.basename(htmlPath)} ...`);
        html = fs.readFileSync(htmlPath, 'utf8');
    }
    // Alle inline <script>...</script>-Blöcke extrahieren und zusammenführen
    // (Monolith hat mehrere Blöcke: f1db, hist, seasons, main)
    const scriptBlocks = [];
    const re = /<script>([\s\S]*?)<\/script>/gi;
    let m;
    while ((m = re.exec(html)) !== null) scriptBlocks.push(m[1]);
    let script = scriptBlocks.join('\n');
    // Gegenversuch ohne Code-Eingriff: SIMCORE_PATCH="alt~>neu@@alt2~>neu2" ersetzt wörtlich im Quelltext (09.10.2026).
    // Trifft ein Muster nicht, bricht der Lauf ab — sonst misst man stillschweigend den unveränderten Stand.
    for (const p of (process.env.SIMCORE_PATCH || '').split('@@').filter(Boolean)) {
        const [alt, neu] = p.split("~>");
        if (!script.includes(alt)) throw new Error(`SIMCORE_PATCH trifft nicht: "${alt}"`);
        script = script.split(alt).join(neu);
        console.log(`[sim-core] Patch: "${alt}" → "${neu}"`);
    }
    // Pace-Daten-Gegenversuch (28.11.2026): SIMCORE_PACE=<pace_ratings_compact.js> ersetzt PACE_RATINGS,
    // z. B. aus `node tests/normalize-elo.js --out <ordner>`, ohne data/f1db.js anzufassen.
    if (process.env.SIMCORE_PACE) {
        const neuJs = fs.readFileSync(process.env.SIMCORE_PACE, 'utf8');
        const objekt = neuJs.slice(neuJs.indexOf('{'), neuJs.lastIndexOf('}') + 1);
        const start = script.indexOf('PACE_RATINGS=');
        if (start < 0) throw new Error('SIMCORE_PACE: PACE_RATINGS= nicht gefunden');
        const off = script.indexOf('{', start);
        let tiefe = 0, ende = -1;
        for (let i = off; i < script.length; i++) {
            const c = script[i];
            if (c === '{') tiefe++;
            else if (c === '}') { tiefe--; if (tiefe === 0) { ende = i + 1; break; } }
        }
        script = script.slice(0, off) + objekt + script.slice(ende);
        console.log(`[sim-core] PACE_RATINGS aus ${process.env.SIMCORE_PACE}`);
    }

    // `let` → `var` für extern sichtbare Globals
    // Außerdem: Balancing-Parameter durch SIM_CONFIG ersetzen (index.html bleibt unverändert)
    let patchedScript = script
        .replace(/\blet\s+GAME_STATE\s*=/, 'var GAME_STATE =')
        // SIM_CONFIG-Block am Anfang injizieren (wird durch Replace-Kette danach genutzt)
        .replace(
            /\bconst\s+VERSION\s*=\s*'[^']*';/,
            m => m + '\nvar SIM_CONFIG = {' +
                'qualiPaceWeight:0.45,qualiCarWeight:0.30,qualiVarianceBase:3,' +
                'trainVarianceBase:5,raceBadDayMin:15,raceBadDayRange:20,' +
                'privateerActivityMult:1.0,rainProbability:0.15,' +
                'paceRaceWeight:0.35,carSpeedRaceWeight:0.25,' +
                'experienceWeight:0.15,strategyWeight:0.10,rainWeight:0.20,dnfMultiplier:1.0};'
        )
        // Qualifying-Varianz
        .replace(
            /const _qHalfVar = 3 \+ \(100 - _qConsVal\) \* 0\.07;/,
            'const _qHalfVar = SIM_CONFIG.qualiVarianceBase + (100 - _qConsVal) * 0.07;'
        )
        // Training-Varianz
        .replace(
            /const _halfVar = 5 \+ \(100 - _consVal\) \* 0\.09;[^\n]*/,
            'const _halfVar = SIM_CONFIG.trainVarianceBase + (100 - _consVal) * 0.09;'
        )
        // Race bad-day Strafe
        .replace(
            /performance -= 15 \+ Math\.random\(\) \* 20;/,
            'performance -= SIM_CONFIG.raceBadDayMin + Math.random() * SIM_CONFIG.raceBadDayRange;'
        )
        // Privateer activityRate
        .replace(
            /eraBase \+ \(Math\.random\(\) \* 0\.20 - 0\.10\)/,
            'eraBase * SIM_CONFIG.privateerActivityMult + (Math.random() * 0.20 - 0.10)'
        )
        // Pace-Gewicht Rennen
        .replace(/_effPace \* 0\.35/, '_effPace * SIM_CONFIG.paceRaceWeight')
        // CarSpeed-Gewicht Rennen
        .replace(/_effCarSpeed \* 0\.25/, '_effCarSpeed * SIM_CONFIG.carSpeedRaceWeight')
        // Erfahrungs-Gewicht
        .replace(/driver\.experience \* 0\.15/g, 'driver.experience * SIM_CONFIG.experienceWeight')
        // Strategie-Gewicht (Rennen + Quali + Training)
        .replace(/team\.strategy \* 0\.1(?!\d)/g, 'team.strategy * SIM_CONFIG.strategyWeight')
        // Regen-Gewicht (Rennen + Quali)
        .replace(/driver\.rain \* 0\.2(?!\d)/g, 'driver.rain * SIM_CONFIG.rainWeight')
        // DNF-Multiplikator (Rennen)
        .replace(
            /const _multiplier = \(GAME_STATE\.dnfRate \?\? 100\) \/ 100;/,
            'const _multiplier = (GAME_STATE.dnfRate ?? 100) / 100 * (SIM_CONFIG.dnfMultiplier ?? 1.0);'
        )
        // DNF-Multiplikator (Qualifying-Runden)
        .replace(
            /const _mult2 = \(GAME_STATE\.dnfRate \?\? 100\) \/ 100;/,
            'const _mult2 = (GAME_STATE.dnfRate ?? 100) / 100 * (SIM_CONFIG.dnfMultiplier ?? 1.0);'
        );


    // Live-Ticker testbar machen (fuer tests/ticker-vs-sim.js):
    // `let liveRaceState` landet in vm.runInNewContext NICHT auf dem Kontextobjekt,
    // der Zustand des Tickers ist von aussen also unsichtbar. Statt die Deklaration
    // umzuschreiben (haengt davon ab, ob sie in einem Block steht), setzen wir einen
    // Getter in DENSELBEN Scope, direkt vor simulateLap - der sieht die Variable
    // immer, unabhaengig vom Scope.
    patchedScript = patchedScript.replace(
        /(\n\s*)function simulateLap\(\)/,
        '$1window.__liveState = function () { return liveRaceState; };$1function simulateLap()');

    // Das fertige raceResult mitschneiden. Noetig, weil finishLiveRace sein
    // applyRaceResults aus dem EIGENEN Scope ruft - ein Ueberschreiben von
    // ctx.applyRaceResults von aussen erreicht diesen Aufruf nicht.
    patchedScript = patchedScript.replace(
        /applyRaceResults\((\w+)\);/g,
        '{ window.__lastRaceResult = $1; applyRaceResults($1); }');

    const ctx = createBrowserStubs();
    try {
        vm.runInNewContext(patchedScript, ctx, { timeout: 30000 });
    } catch(e) {
        // Initialisierungsfehler durch fehlende DOM-Events sind ok –
        // solange simulateRace UND SEASON_DATA verfügbar sind.
        if (typeof ctx.simulateRace !== 'function') throw e;
        if (typeof ctx.SEASON_DATA === 'undefined') {
            console.error('[sim-core] VM-Abbruch vor SEASON_DATA:', e.message);
            console.error('[sim-core] Stack:', e.stack);
            throw new Error('SEASON_DATA nicht initialisiert. Browser-Stub lückenhaft – siehe Fehler oben.');
        }
        // Nicht-kritische Fehler (z.B. DOMContentLoaded-Handler) – ignorieren
    }

    console.log(`[sim-core] Geladen. simulateRace: ${typeof ctx.simulateRace}, SEASON_DATA: ${typeof ctx.SEASON_DATA}`);
    _cachedCtx = ctx;
    return ctx;
}

let _simConfigDefaults = null;

/**
 * Wie getContext(), aber überschreibt SIM_CONFIG mit den übergebenen Werten.
 * Setzt vorher auf Defaults zurück – sicher für mehrere Aufrufe mit verschiedenen Configs.
 */
function getContextWithConfig(config = {}) {
    const ctx = getContext();
    if (!_simConfigDefaults) {
        _simConfigDefaults = { ...ctx.SIM_CONFIG };
    }
    // Erst zurücksetzen, dann überschreiben
    Object.assign(ctx.SIM_CONFIG, _simConfigDefaults, config);
    return ctx;
}

module.exports = { getContext, getContextWithConfig };
