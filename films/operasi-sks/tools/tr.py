import sys,subprocess,numpy as np,sherpa_onnx
M="/home/claude/asr/sherpa-onnx-whisper-small/"
rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=M+"small-encoder.int8.onnx",decoder=M+"small-decoder.int8.onnx",tokens=M+"small-tokens.txt",language="id",task="transcribe",num_threads=4)
for rg in sys.argv[2:]:
    a,b=map(float,rg.split("-"))
    raw=subprocess.run(["ffmpeg","-v","error","-ss",str(a),"-t",str(b-a),"-i",sys.argv[1],"-f","f32le","-ac","1","-ar","16000","-"],capture_output=True).stdout
    p=np.frombuffer(raw,np.float32);s=rec.create_stream();s.accept_waveform(16000,p);rec.decode_stream(s);print(rg,s.result.text)
