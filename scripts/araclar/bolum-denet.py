# Seçilen bölümlerin her satırı yeniden koşu betiğinde var mı? python bolum-denet.py <orijinal> <kopya> sözcük...
import sys
orig = open(sys.argv[1], encoding='utf-8').read().split('\n')
copy = open(sys.argv[2], encoding='utf-8').read().split('\n')
cs = set(l.strip() for l in copy)
heads = [i for i, l in enumerate(orig) if l.startswith('  // ---')]
for k in sys.argv[3:]:
    for i in [h for h in heads if k in orig[h]]:
        j = next((h for h in heads if h > i), len(orig))
        rng = [l for l in orig[i:j] if l.strip() and l.strip() not in ('{', '}')]
        miss = [l for l in rng if l.strip() not in cs]
        print(f'{k}: satır {i+1}-{j}, {len(rng)} satır, eksik {len(miss)}', miss[:3])
