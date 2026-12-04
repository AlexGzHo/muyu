"""Pre-render a consistent Spanish female neural narrator; no inference on the child's device."""
import hashlib
import json
import os
import pathlib
import re
import subprocess
import tempfile

import numpy as np
import soundfile as sf
import torch
from kokoro import KPipeline

ROOT = pathlib.Path("public/voice")
ROOT.mkdir(parents=True, exist_ok=True)
phrases = json.loads(subprocess.check_output(["node", "--experimental-strip-types", "scripts/voice-catalog.mjs"], text=True))
words = {str(i): w for i,w in enumerate(["cero","uno","dos","tres","cuatro","cinco","seis","siete","ocho","nueve","diez"])}
def teacher(text):
    if text.startswith("Faltan "):
        n = text.split()[1]
        return "Vamos a intentarlo otra vez. " + ("Falta una fruta." if n == "1" else f"Faltan {n} frutas.")
    if text.startswith("Pusiste "):
        n = text.split()[1]
        return "Casi lo tienes. Toca la canasta para quitar " + ("una fruta." if n == "1" else f"{n} frutas.")
    if text.startswith("La canasta necesita"):
        return "Mira bien. " + text + "."
    if text.startswith("Coloca "):
        return "¡Vamos a contar! " + text
    if text.startswith("Ordena los pasos"):
        return "Escucha. Vamos a ordenar esta historia. " + text.split(':',1)[1].replace('"','').strip() + "."
    if text.startswith("Bienvenido a Muyu"):
        return "¡Hola! Te doy la bienvenida a Muyu. Elige a tu amiguito del bosque. Vamos a jugar, a ganar frutas y a cuidarlo. ¡Verás cómo crece!"
    return text
torch.set_num_threads(min(4,os.cpu_count() or 1))
pipeline = KPipeline(lang_code="e",device="cpu",repo_id="hexgrad/Kokoro-82M")
index = {}
for phrase in phrases:
    text = re.sub(r"\b\d+\b", lambda m: words.get(m.group(),m.group()), teacher(phrase))
    name = hashlib.sha256(("dora-093-v1:"+text).encode()).hexdigest()[:24]+".mp3"
    target = ROOT / name
    if not target.exists():
        parts = [audio.detach().cpu().numpy() for _,_,audio in pipeline(text,voice="ef_dora",speed=.93) if audio is not None]
        if not parts: raise RuntimeError(f"No audio produced: {phrase}")
        gap = np.zeros(3600,dtype=np.float32)
        joined = np.concatenate([p for i,a in enumerate(parts) for p in ([gap,a] if i else [a])])
        if len(joined)<2400 or not np.isfinite(joined).all() or np.max(np.abs(joined))<.005:
            raise RuntimeError(f"Invalid narration: {phrase}")
        with tempfile.TemporaryDirectory() as tmp:
            wav = pathlib.Path(tmp)/"speech.wav"
            sf.write(wav,joined,24000)
            subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-i",str(wav),"-ac","1","-c:a","libmp3lame","-b:a","48k",str(target)],check=True)
    index[phrase]=name
    print(f"Recorded {len(index)}/{len(phrases)}: {phrase}",flush=True)
for file in ROOT.glob("*.mp3"):
    if file.name not in index.values(): file.unlink()
(ROOT/"index.json").write_text(json.dumps(index,ensure_ascii=False,indent=2),encoding="utf-8")
print(f"Voice pack: {len(index)} phrases; {sum(p.stat().st_size for p in ROOT.glob('*.mp3'))} bytes")
