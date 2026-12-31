"""voice/naskah_master.txt (angka biasa + tanda [..]) -> voice/naskah.txt (subtitle) dan voice/naskah_elevenlabs.txt (angka dieja, singkatan dipisah)."""
import re
S = "nol satu dua tiga empat lima enam tujuh delapan sembilan".split()
def eja(n):
    if n < 10: return S[n]
    if n < 20: return {10: "sepuluh", 11: "sebelas"}.get(n) or S[n - 10] + " belas"
    if n < 100: return S[n // 10] + " puluh" + (" " + S[n % 10] if n % 10 else "")
    if n < 1000: return ("seratus" if n < 200 else S[n // 100] + " ratus") + (" " + eja(n % 100) if n % 100 else "")
    if n < 1000000: return ("seribu" if n < 2000 else eja(n // 1000) + " ribu") + (" " + eja(n % 1000) if n % 1000 else "")
    raise ValueError(n)
m = open("voice/naskah_master.txt", encoding="utf-8").read().strip() + "\n"
open("voice/naskah.txt", "w", encoding="utf-8").write(re.sub(r"\[[a-z ]+\] ?", "", m))
t = re.sub(r"(\d)\.(\d{3})", r"\1\2", m).replace("50+", "lima puluh plus").replace("20-an", "dua puluhan").replace("ke-9", "kesembilan").replace("1 juta", "satu juta")
t = re.sub(r"(\d+)%", lambda k: eja(int(k[1])) + " persen", t); t = re.sub(r"\d+", lambda k: eja(int(k[0])), t)
for a, b in {"AQW": "A-Q-W", "XP": "X-P", "NPC": "N-P-C", " AC": " A-C", "chchallenge": "C-H challenge", "battleoff": "battle off", "firewar": "fire war", "icestormarena": "icestorm arena", "icestormunder": "icestorm under", "icewing": "ice wing", "timeinn": "time inn"}.items(): t = re.sub(re.escape(a) + r"(?![a-z])", b, t)
t = re.sub(r"(^|[.!?] |\] )([a-z])", lambda k: k[1] + k[2].upper(), t, flags=re.M); assert not re.search(r"\d", t); open("voice/naskah_elevenlabs.txt", "w", encoding="utf-8").write(t)
k = len(re.sub(r"\[[a-z ]+\]", "", t).split()); print(k, "kata,", len(t), "huruf, sekitar", f"{k / 2.4 / 60:.1f} menit", re.findall(r"\[[a-z ]+\]", t))
print("terlarang:", re.findall(r"curang|komunitas|wipe|Legend\b|gasps|powered|mancing\b", t, re.I))
print("berulang:", {w: len(re.findall(rf"\b{w}\b", t, re.I)) for w in "gratis terus ambil jadi nanti habis nambah".split()})
