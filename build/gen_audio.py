# Kokoro (ochiq neyron TTS) bilan tabiiy ovozlarni oldindan yozib qo'yadi: www/audio/<kalit>.mp3
import json, os, subprocess, sys, time
items = json.load(open(sys.argv[1])); out = sys.argv[2]; md = sys.argv[3]
os.makedirs(out, exist_ok=True)
keys = {i["k"] for i in items}
for f in os.listdir(out):
    if f.endswith(".mp3") and f[:-4] not in keys:
        os.remove(os.path.join(out, f))
todo = [i for i in items if not os.path.exists(f"{out}/{i['k']}.mp3")]
print(len(items), "jami,", len(todo), "yangi", flush=True)
if todo:
    import soundfile as sf
    from kokoro_onnx import Kokoro
    tts = Kokoro(f"{md}/kokoro-v1.0.onnx", f"{md}/voices-v1.0.bin")
    VOICE = {"f": "af_heart", "m": "am_michael"}
    t0 = time.time()
    for n, i in enumerate(todo):
        try:
            s, sr = tts.create(i["say"], voice=VOICE[i["v"]], speed=0.92, lang="en-us")
        except Exception as e:
            print("XATO", i, e, flush=True); continue
        sf.write("/tmp/a.wav", s, sr)
        trim = "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,adelay=60,apad=pad_dur=0.1"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "/tmp/a.wav", "-af", trim, "-ac", "1", "-ar", "24000", "-b:a", "48k", f"{out}/{i['k']}.mp3"], check=True)
        if n % 100 == 0:
            print(n, "/", len(todo), f"{time.time() - t0:.0f}s", flush=True)
have = sorted(k for k in keys if os.path.exists(f"{out}/{k}.mp3"))
json.dump(have, open(f"{out}/index.json", "w"))
print("tayyor:", len(have), flush=True)
