// 対戦シミュレーション（Node.js 版）。ブラウザなしで index.html のゲームの仕組みをそのまま動かす。
// 使い方:
//   node _simnode.js                 … 66組すべてを1組40試合に届くまで回す（_res.jsonl にすでにある試合は数えて続きから）
//   node _simnode.js --n 40 --jobs 7 … 1組の試合数・同時に動かす数を変える
//   node _simnode.js --pairs 0,5 --n 2 --out _test.jsonl … 一部の組だけ試す
// 中身は _sim.js と同じ：両者レベル3（greedyRollPick 6世界・0.4秒まで）、先後を交互。
const fs = require('fs'), path = require('path'), vm = require('vm');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const HERE = __dirname;

// ---- ゲームを読み込む（index.html の <script id="game"> を、画面なしの入れ物で動かす） ----
function loadGame() {
  const html = fs.readFileSync(path.join(HERE, 'index.html'), 'utf8');
  const m = html.match(/<script id="game">([\s\S]*?)<\/script>/);
  if (!m) throw new Error('index.html に <script id="game"> が見つかりません');
  // 画面・音まわりは「何を呼んでも何もしない」ものに置き換える
  const dummy = new Proxy(function () {}, {
    get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : k === Symbol.iterator ? function* () {} : dummy,
    set: () => true, apply: () => dummy, construct: () => dummy, has: () => true,
  });
  const store = new Map();
  // worker ごとに別の実行環境なので、Node 自身の global に画面の代わりを置いて、そのまま動かす
  const g = globalThis;
  const put = (k, v) => Object.defineProperty(g, k, { value: v, writable: true, configurable: true });
  Object.entries({
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {},
    requestAnimationFrame: () => 0, cancelAnimationFrame() {},
    localStorage: { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
    document: dummy, navigator: dummy, location: dummy, history: dummy, matchMedia: () => dummy,
    addEventListener() {}, removeEventListener() {}, getComputedStyle: () => dummy,
    AudioContext: dummy, webkitAudioContext: dummy, Image: dummy, Audio: dummy, fetch: () => Promise.resolve(dummy),
    innerWidth: 1280, innerHeight: 800, devicePixelRatio: 1, screen: dummy, window: g, self: g,
  }).forEach(([k, v]) => put(k, v));
  // ゲームの中身は { … } で包まれているので、最後の } の直前に「中の名前を取り出す口」を差し込む
  const src = m[1], end = src.lastIndexOf('}');
  vm.runInThisContext(src.slice(0, end) + '\n;globalThis.__ev=s=>eval(s);\n' + src.slice(end), { filename: 'index.html#game' });
  return s => g.__ev(s);
}

// ---- 1組ぶんの試合を回す（worker の中） ----
function runWorker() {
  const E = loadGame();
  const THEMES = E('THEMES'), themeIds = E('themeIds'), newGame = E('newGame'), startRound = E('startRound'), roundDone = E('roundDone'),
    resolveStep = E('resolveStep'), judge = E('judge'), afterJudge = E('afterJudge'), greedy = E('greedyRollPick'), total = E('total');
  const nop = () => {};
  const pairs = []; for (let a = 0; a < THEMES.length; a++) for (let b = a + 1; b < THEMES.length; b++) pairs.push([a, b]);
  parentPort.on('message', ({ pi, from, to }) => {
    const [a, b] = pairs[pi];
    for (let i = from; i < to; i++) {
      const t0 = Date.now(), aP = i % 2 === 0, TA = THEMES[a], TB = THEMES[b], side = { p: aP ? 'A' : 'B', c: aP ? 'B' : 'A' };
      try {
        const g = newGame(themeIds(aP ? TA : TB), themeIds(aP ? TB : TA));
        const cards = { A: {}, B: {} }, pr = { A: [], B: [] }, rw = []; let r = 0, steps = 0;
        startRound(g, nop);
        while (true) {
          while (!roundDone(g)) {
            const pc = greedy(g, 'p', 6, 400), cc = greedy(g, 'c', 6, 400);
            for (const [c, s] of [[pc, 'p'], [cc, 'c']]) if (c) { const k = side[s]; cards[k][c.id] = (cards[k][c.id] || 0) + 1; }
            resolveStep(g, pc, cc, nop); steps++;
            for (const s of ['p', 'c']) { const f = g.P[s].f; if (f && !pr[side[s]].includes(f)) pr[side[s]].push(f); }
          }
          const man = g.manifest, tp = total(g, 'p'), tc = total(g, 'c'), jr = judge(g, nop); r++;
          rw.push({ m: man ? 1 : 0, w: jr.win ? side[jr.win] : 'T', amt: jr.amount, A: aP ? tp : tc, B: aP ? tc : tp });
          const x = afterJudge(g); if (x === 'end' || r > 80) break; startRound(g, nop);
        }
        const balA = g.bal * (aP ? 1 : -1), dz = { A: g.D[aP ? 'p' : 'c'], B: g.D[aP ? 'c' : 'p'] };
        parentPort.postMessage({ t: 'game', pair: pi, a: TA.id, b: TB.id, first: aP ? 'A' : 'B', win: balA > 0 ? 'A' : balA < 0 ? 'B' : 'T', bal: balA,
          rounds: r, steps, aspect: g.aspect, man: g.manifest ? 1 : 0, pr, dy: { A: dz.A.used ? 1 : 0, B: dz.B.used ? 1 : 0 }, rw, cards, ms: Date.now() - t0, i, src: 'node' });
      } catch (e) {
        parentPort.postMessage({ t: 'err', pair: pi, a: TA.id, b: TB.id, i, msg: String(e && e.stack || e) });
      }
    }
    parentPort.postMessage({ t: 'pairdone', pair: pi });
  });
}

// ---- 全体の指揮（main） ----
function main() {
  const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
  const N = +arg('n', 40), JOBS = +arg('jobs', 7), OUT = path.resolve(HERE, arg('out', '_res.jsonl')), ONLY = arg('pairs', null);
  // テーマの数は index.html から数える（main ではゲームを読み込まない）
  const T = (fs.readFileSync(path.join(HERE, 'index.html'), 'utf8').match(/\{f:'\w+',id:'\w+',name:'/g) || []).length, P = T * (T - 1) / 2;
  // すでにある試合を組ごとに数える
  const have = new Array(P).fill(0);
  if (fs.existsSync(OUT)) for (const l of fs.readFileSync(OUT, 'utf8').split('\n')) {
    try { const r = JSON.parse(l); if (r.t === 'game') have[r.pair]++; } catch (e) {}
  }
  const todo = [];
  for (let pi = 0; pi < P; pi++) {
    if (ONLY && !ONLY.split(',').includes(String(pi))) continue;
    if (have[pi] < N) todo.push({ pi, from: have[pi], to: N });
  }
  // 残りが多い組から先に配る（最後に1本だけ長く残るのを防ぐ）
  todo.sort((x, y) => (y.to - y.from) - (x.to - x.from));
  const total = todo.reduce((s, t) => s + t.to - t.from, 0);
  console.log(`残り ${todo.length} 組 / ${total} 試合を ${JOBS} 本で回します → ${path.basename(OUT)}`);
  if (!todo.length) return;
  const out = fs.openSync(OUT, 'a');
  const t0 = Date.now(); let done = 0, errs = 0, alive = 0;
  for (let j = 0; j < Math.min(JOBS, todo.length); j++) {
    const w = new Worker(__filename, { workerData: {} }); alive++;
    const next = () => { const t = todo.shift(); if (t) w.postMessage(t); else w.terminate(); };
    w.on('message', m => {
      if (m.t === 'pairdone') return next();
      fs.writeSync(out, JSON.stringify(m) + '\n');
      if (m.t === 'err') { errs++; console.log('エラー:', m.a, m.b, m.msg.split('\n')[0]); }
      done++;
      if (done % 10 === 0 || done === total) {
        const sec = (Date.now() - t0) / 1000, left = sec / done * (total - done);
        console.log(`${done}/${total} 試合  経過 ${Math.round(sec / 60)}分  残り約 ${Math.round(left / 60)}分  エラー ${errs}`);
      }
    });
    w.on('error', e => console.log('worker エラー:', e));
    w.on('exit', () => { if (--alive === 0) { fs.closeSync(out); console.log('完了'); } });
    next();
  }
}

if (isMainThread) main(); else runWorker();
