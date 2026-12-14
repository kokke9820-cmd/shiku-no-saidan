# 対戦シミュレーションの結果（_res.jsonl）を集計して、_report.html を作る
# 使い方:  python _ana.py
import json, re, math, html, collections, datetime, pathlib

HERE = pathlib.Path(__file__).parent
RES = HERE / '_res.jsonl'
OUT = HERE / '_report.html'
SRC = (HERE / 'index.html').read_text(encoding='utf-8')

# ---- index.html から名前を読む ----
THEMES = re.findall(r"\{f:'(\w+)',id:'(\w+)',name:'([^']+)'", SRC)  # (勢力, id, 名前)
THEME_IDS = [t[1] for t in THEMES]
THEME_NAME = {t[1]: t[2] for t in THEMES}
CARD_NAME = {m[0]: m[1] for m in re.findall(r"C\('\w+','\w*','(\w+)','([^']+)'", SRC)}
CARD_NAME['symptom'] = '症状（相手に送られた札）'
FAC_NAME = {'sei': '生', 'rou': '老', 'byo': '病', 'shi': '死'}
THEME_FAC = {t[1]: t[0] for t in THEMES}
ALL_PAIRS = len(THEME_IDS) * (len(THEME_IDS) - 1) // 2

# ---- データを読む ----
games = []
for line in RES.read_text(encoding='utf-8').splitlines():
    try:
        r = json.loads(line)
    except ValueError:
        continue
    if r.get('t') == 'game':
        games.append(r)


def wilson(w, n, z=1.96):
    if not n:
        return 0, 0
    p = w / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return c - h, c + h


# ---- 集計 ----
S = {t: dict(g=0, w=0.0, first_g=0, first_w=0.0, margin=0, cards=collections.defaultdict(lambda: [0, 0.0]))
     for t in THEME_IDS}
M = collections.defaultdict(lambda: [0, 0.0])  # (a,b) -> [試合数, aの勝ち]
first_w = draws = 0
rounds = collections.Counter()
margins = []
for r in games:
    side = {'A': r['a'], 'B': r['b']}
    if r['win'] == 'T':
        draws += 1
    first_w += 1 if r['win'] == r['first'] else (0.5 if r['win'] == 'T' else 0)
    rounds[r['rounds']] += 1
    margins.append(abs(r['bal']))
    for k, o in (('A', 'B'), ('B', 'A')):
        t, ot = side[k], side[o]
        res = 1 if r['win'] == k else (0.5 if r['win'] == 'T' else 0)
        s = S[t]
        s['g'] += 1
        s['w'] += res
        s['margin'] += r['bal'] if k == 'A' else -r['bal']
        if r['first'] == k:
            s['first_g'] += 1
            s['first_w'] += res
        for c in r['cards'][k]:
            s['cards'][c][0] += 1
            s['cards'][c][1] += res
        M[(t, ot)][0] += 1
        M[(t, ot)][1] += res

pairs_done = {frozenset((r['a'], r['b'])) for r in games}
n = len(games)

# ---- HTML を作る ----
e = html.escape


def pct(x):
    return f'{x * 100:.0f}%'


def heat(wr):
    # 50% を白、勝ちが多いほど赤、負けが多いほど青
    d = max(-1, min(1, (wr - 0.5) * 2.5))
    if d >= 0:
        return f'rgb(255,{int(255 - 120 * d)},{int(255 - 120 * d)})'
    return f'rgb({int(255 + 120 * d)},{int(255 + 90 * d)},255)'


rows = []
for t in sorted(THEME_IDS, key=lambda t: -(S[t]['w'] / S[t]['g'] if S[t]['g'] else -1)):
    s = S[t]
    if not s['g']:
        rows.append(f'<tr class="none"><td>{FAC_NAME[THEME_FAC[t]]}</td><td>{e(THEME_NAME[t])}</td>'
                    f'<td colspan="5">まだ試合がありません</td></tr>')
        continue
    wr = s['w'] / s['g']
    lo, hi = wilson(s['w'], s['g'])
    bar = (f'<div class="bar"><span class="ci" style="left:{lo * 100}%;width:{(hi - lo) * 100}%"></span>'
           f'<span class="dot" style="left:{wr * 100}%"></span><span class="mid"></span></div>')
    fw = pct(s['first_w'] / s['first_g']) if s['first_g'] else '-'
    rows.append(f'<tr><td>{FAC_NAME[THEME_FAC[t]]}</td><td>{e(THEME_NAME[t])}</td><td class="num">{s["g"]}</td>'
                f'<td class="num"><b>{pct(wr)}</b></td><td>{bar}</td><td class="num">{fw}</td>'
                f'<td class="num">{s["margin"] / s["g"]:+.0f}</td></tr>')

# 相性表
head = ''.join(f'<th class="v">{e(THEME_NAME[t])}</th>' for t in THEME_IDS)
mrows = []
for a in THEME_IDS:
    cells = []
    for b in THEME_IDS:
        if a == b:
            cells.append('<td class="self"></td>')
            continue
        g, w = M[(a, b)]
        if not g:
            cells.append('<td class="empty">·</td>')
        else:
            cells.append(f'<td style="background:{heat(w / g)}" title="{g}試合">{pct(w / g)}</td>')
    mrows.append(f'<tr><th>{e(THEME_NAME[a])}</th>{"".join(cells)}</tr>')

# 札ごとの勝率（出した試合だけで数える）
card_secs = []
for t in THEME_IDS:
    s = S[t]
    if s['g'] < 20:
        continue
    lst = [(c, g, w / g) for c, (g, w) in s['cards'].items() if g >= max(8, s['g'] * 0.15) and g <= s['g'] * 0.95]
    if len(lst) < 4:
        continue
    base = s['w'] / s['g']
    lst.sort(key=lambda x: -x[2])

    def li(x):
        c, g, wr = x
        return f'<li>{e(CARD_NAME.get(c, c))} <span class="num">{pct(wr)}</span> <small>({g}試合, {wr - base:+.0%})</small></li>'
    card_secs.append(f'<div class="cardbox"><h3>{e(THEME_NAME[t])} <small>全体 {pct(base)}</small></h3>'
                     f'<div class="cols"><div><h4>出すと勝ちやすい札</h4><ol>{"".join(li(x) for x in lst[:4])}</ol></div>'
                     f'<div><h4>出しても勝ちにくい札</h4><ol>{"".join(li(x) for x in lst[::-1][:4])}</ol></div></div></div>')

warn = ''
if len(pairs_done) < ALL_PAIRS:
    warn = (f'<p class="warn">⚠ まだ途中のデータです：{ALL_PAIRS}組の組み合わせのうち、{len(pairs_done)}組しか対戦していません。'
            f'対戦していない相手が多いテーマは、勝率がかたよって見えます。</p>')

margins.sort()
doc = f'''<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><title>対戦シミュレーション集計</title>
<style>
body{{font-family:"Yu Gothic UI","Hiragino Sans",sans-serif;margin:24px;color:#222;background:#faf8f4;max-width:1100px}}
h1{{font-size:22px}} h2{{font-size:18px;margin-top:32px;border-bottom:2px solid #8b2a2a;padding-bottom:4px}}
table{{border-collapse:collapse}} td,th{{padding:4px 8px;border-bottom:1px solid #e4ded4;font-size:14px}}
.num{{text-align:right;font-variant-numeric:tabular-nums}} .none td{{color:#999}}
.bar{{position:relative;width:220px;height:14px;background:#eee;border-radius:7px}}
.ci{{position:absolute;top:3px;height:8px;background:#d9a5a5;border-radius:4px}}
.dot{{position:absolute;top:1px;width:12px;height:12px;margin-left:-6px;background:#8b2a2a;border-radius:50%}}
.mid{{position:absolute;left:50%;top:-2px;height:18px;border-left:1px dashed #555}}
.mx td{{text-align:center;width:44px;font-size:12px;border:1px solid #fff}} .mx th{{font-size:12px;text-align:right}}
.mx th.v{{writing-mode:vertical-rl;text-align:left;height:110px}} .self{{background:#ccc}} .empty{{color:#bbb}}
.warn{{background:#fff3cd;border:1px solid #e0c060;padding:10px;border-radius:6px}}
.stats span{{display:inline-block;margin-right:24px}} .cardbox{{margin-bottom:18px}} .cols{{display:flex;gap:40px}}
h3{{font-size:16px;margin-bottom:4px}} h4{{font-size:13px;margin:4px 0;color:#666}} ol{{margin:0;padding-left:22px}} li{{font-size:14px}}
small{{color:#777}}
</style></head><body>
<h1>対戦シミュレーション集計</h1>
<p><small>作成: {datetime.datetime.now():%Y-%m-%d %H:%M}　/　元データ: _res.jsonl</small></p>
{warn}
<div class="stats">
<span>試合数 <b>{n}</b></span><span>組み合わせ <b>{len(pairs_done)} / {ALL_PAIRS}</b></span>
<span>先攻の勝率 <b>{pct(first_w / n) if n else '-'}</b></span><span>引き分け <b>{draws}</b></span>
<span>点差の中央値 <b>{margins[len(margins) // 2] if margins else '-'}</b></span>
<span>ラウンド数 {' / '.join(f'{k}回:{v}' for k, v in sorted(rounds.items()))}</span>
</div>

<h2>テーマごとの勝率</h2>
<p><small>●が勝率、薄い帯は「本当の勝率はたぶんこの範囲」（95%）。点線が50%。帯が点線をまたいでいなければ、強すぎ・弱すぎの可能性が高いです。</small></p>
<table><tr><th>勢力</th><th>テーマ</th><th>試合</th><th>勝率</th><th></th><th>先攻時</th><th>平均点差</th></tr>{"".join(rows)}</table>

<h2>相性表</h2>
<p><small>行のテーマから見た、列のテーマへの勝率。赤いほど有利、青いほど不利。「·」はまだ対戦なし。</small></p>
<table class="mx"><tr><th></th>{head}</tr>{"".join(mrows)}</table>

<h2>札ごとの勝率</h2>
<p><small>その札を出した試合での勝率。（）内は、テーマ全体の勝率との差。札が強いのか、勝っている展開で出やすいだけなのかは、この数字だけでは区別できません。</small></p>
{"".join(card_secs) or '<p>まだ試合数が足りません。</p>'}
</body></html>'''
OUT.write_text(doc, encoding='utf-8')
print(f'{n} 試合 / {len(pairs_done)} 組 -> {OUT.name}')
