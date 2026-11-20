"""Menyusun manifest rekaman suara.

Rekaman utama (ElevenLabs) ada di audio/ dan audio/asesmen/.
Rekaman lama Gadis (edge-tts) ada di audio/gadis/ dan audio/asesmen/gadis/.
Kalau sebuah kalimat belum punya rekaman utama, manifest utama menunjuk ke rekaman Gadis,
sehingga semua kalimat tetap bersuara.

Pemakaian: python tools/susun_rekaman.py narasi.json asesmen.json
(asesmen.json dibuat dengan: node tools/suara_asesmen.js > asesmen.json)
"""
import json
import os
import sys

LABEL = os.environ.get("REKAMAN_LABEL", "Vey")
SUARA = os.environ.get("REKAMAN_SUARA", "ElevenLabs eleven_v4: Vey (narator), Bombolong (Si Nasi)")


def susun(sumber, folder):
    kunci = list(json.load(open(sumber, encoding="utf-8")).keys())
    files, baru, cadangan, kosong = {}, 0, 0, []
    for k in kunci:
        if os.path.getsize(os.path.join(folder, k + ".mp3")) if os.path.exists(os.path.join(folder, k + ".mp3")) else 0:
            files[k] = k + ".mp3"
            baru += 1
        elif os.path.exists(os.path.join(folder, "gadis", k + ".mp3")):
            files[k] = "gadis/" + k + ".mp3"
            cadangan += 1
        else:
            kosong.append(k)
    json.dump({"voice": SUARA, "label": LABEL, "files": files},
              open(os.path.join(folder, "manifest.json"), "w", encoding="utf-8"), ensure_ascii=False)
    print(f"{folder}: {baru} rekaman baru, {cadangan} memakai Gadis, {len(kosong)} tanpa rekaman {kosong}")


if __name__ == "__main__":
    susun(sys.argv[1], "audio")
    susun(sys.argv[2], os.path.join("audio", "asesmen"))
