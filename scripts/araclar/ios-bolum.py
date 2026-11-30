# ios-kontrol'ün bölüm seçen dayanıklı kopyası. Her üst düzey bölüm (başlık yorumundan sonra gelen çıplak blok
# ya da for döngüsü) try/catch içinde: bir bölüm çökerse işaretlenir, gerisi sürer. Sözcük verilirse yalnızca
# başlığında sözcüklerden biri geçen bölümler koşar.
#
# dayanikli.py'deki hata düzeltildi: bölüm dışındaki üst düzey koddaki for döngüleri bölüm sanılıp atılıyordu
# (aynı başlık altında düz kod varsa o başlığın bütün kodu artık olduğu gibi kalır).
#
# python -I ios-bolum.py <depo klasörü> <çıktı .mjs> [sözcük ...]
# node <çıktı .mjs> http://localhost:PORT/devre-simulatoru/        (IOS_CPU=4 ile 4 kat yavaş)
import json, sys
NL = chr(10)
repo, out_path, keys = sys.argv[1], sys.argv[2], sys.argv[3:]
src = open(repo + '/scripts/ios-kontrol.mjs', encoding='utf-8').read()
head, rest = src.split(NL + 'try {' + NL, 1)
body, tail = rest.split(NL + '} finally {' + NL, 1)

# (başlık, metin, bölüm mü) parçaları
blocks, cur, depth, title, wrapped = [], [], 0, '', False
for ln in body.split(NL):
    if depth == 0 and ln.startswith('  // ---'):
        title = ln.strip('/ -')[:70]
    opens = depth == 0 and (ln == '  {' or (ln.startswith('  for (') and ln.endswith('{')))
    depth += ln.count('{') - ln.count('}')
    if opens and depth > 0:
        cur = [ln]
        wrapped = True
    elif depth == 0 and wrapped and ln == '  }':
        cur.append(ln)
        blocks.append((title, cur, True))
        cur, wrapped = [], False
    elif wrapped:
        cur.append(ln)
    else:
        blocks.append((title, [ln], False))

# Başlığı altında düz (bölüm dışı) kod olan başlıklar: bütün kodu olduğu gibi kalır.
def is_code(line):
    s = line.strip()
    return s != '' and not s.startswith('//')

plain_titles = {t for t, lines, sec in blocks if not sec and any(is_code(l) for l in lines)}
out, chosen = [], 0
for t, lines, sec in blocks:
    if not sec:
        out.extend(lines)
    elif t in plain_titles:
        out.extend(lines)
    elif not keys or any(k in t for k in keys):
        chosen += 1
        first = lines[0]
        out.append('  try { ' + first.strip())
        out.extend(lines[1:-1])
        out.append('  } } catch (e) { check(' + json.dumps('bölüm çöktü: ' + t, ensure_ascii=False)
                   + ', false, String(e?.message ?? e).split(String.fromCharCode(10))[0].slice(0, 160)); }')
print(chosen, 'bölüm seçildi; düz kodlu başlıklar her zaman koşar:', len(plain_titles))
res = head + NL + 'try {' + NL + NL.join(out) + NL + '} finally {' + NL + tail
res = res.replace('import.meta.url', json.dumps('file:///' + repo + '/scripts/ios-kontrol.mjs'))
open(out_path, 'w', encoding='utf-8', newline=NL).write(res)
