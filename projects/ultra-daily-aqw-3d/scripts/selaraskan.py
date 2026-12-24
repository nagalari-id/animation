"""Cocokkan transkrip (argumen 1) dengan voice/naskah.txt -> voice/words.json. Kata yang beda ejaan diinterpolasi."""
import difflib, json, re, sys
kata = open("voice/naskah.txt", encoding="utf-8").read().split()
tr = json.load(open(sys.argv[1])); tr = tr["words"] if isinstance(tr, dict) else tr
n = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
A, B = [n(k) for k in kata], [n(w["w"]) for w in tr]
out = [None] * len(kata)
for op, i0, i1, j0, j1 in difflib.SequenceMatcher(None, A, B, False).get_opcodes():
    if op == "equal" or (op == "replace" and i1 - i0 == j1 - j0):
        for i, j in zip(range(i0, i1), range(j0, j1)): out[i] = [tr[j]["s"], tr[j]["e"]]
    elif i1 > i0:
        s = tr[j0]["s"] if j1 > j0 else tr[max(0, j0 - 1)]["e"]
        e = tr[j1 - 1]["e"] if j1 > j0 else (tr[j0]["s"] if j0 < len(tr) else s + .3)
        L = [len(kata[i]) + 1 for i in range(i0, i1)]; c = 0
        for i, l in zip(range(i0, i1), L):
            out[i] = [s + (e - s) * c / sum(L), s + (e - s) * (c + l) / sum(L)]; c += l
        print(op, kata[i0:i1], [w["w"] for w in tr[j0:j1]], round(s, 2), round(e, 2))
json.dump([{"w": k, "s": round(a, 3), "e": round(max(b, a + .06), 3)} for k, (a, b) in zip(kata, out)], open("voice/words.json", "w"), ensure_ascii=False)
