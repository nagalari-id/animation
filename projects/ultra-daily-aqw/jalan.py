# -*- coding: utf-8 -*-
"""python3 jalan.py render|audio [opsi]  -> mesin skill stikman-cerita + aset_aqw. Lokasi mesin bisa diatur lewat STIKMAN_SCRIPTS."""
import glob, os, sys
S = os.environ.get("STIKMAN_SCRIPTS") or (glob.glob(os.path.expanduser("~/.claude/plugins/**/stikman-cerita/scripts"), recursive=True) + [""])[0]
D = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [D, S]
import aset_aqw  # noqa: E402,F401  (juga dimuat ulang di tiap proses render)

if __name__ == "__main__":
    mode = sys.argv.pop(1)
    sys.argv.insert(1, D)
    __import__(mode).main()
