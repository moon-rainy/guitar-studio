"""Extract frame-level polyphonic pitch, onset and pitch contours from guitar stems."""
import sys,time
from pathlib import Path
import soundfile as sf
import numpy as np
from scipy.signal import resample_poly
import onnxruntime as ort

folder=Path(__file__).resolve().parents[1]/'local-audio'
opt=ort.SessionOptions()
opt.intra_op_num_threads=2
model=ort.InferenceSession(str(Path(sys.prefix)/'Lib/site-packages/basic_pitch/saved_models/icassp_2022/nmp.onnx'),opt)
def infer(name):
    path=folder/(name+'-guitar.flac')
    while not (folder/(name+'-backing.flac')).exists():time.sleep(3)
    x,sr=sf.read(path,dtype='float32')
    x=resample_poly(x.mean(1),22050,sr)
    duration=len(x)/22050
    hop=43844-30*256
    t=np.arange(0,len(x),hop)
    x=np.pad(x,(15*256,43844))
    outputs=[]
    for i in range(0,len(t),6):
        a=np.stack([x[k:k+43844] for k in t[i:i+6]])[:,:,None]
        outputs.append(model.run(['StatefulPartitionedCall:'+str(j) for j in [1,2,0]],{'serving_default_input_2:0':a}))
    notes,onsets,contours=[np.concatenate(v)[:,15:-15,:].reshape(-1,v[0].shape[-1]) for v in zip(*outputs)]
    times=(t[:,None]+np.arange(142)*256).flatten()/22050
    np.savez(folder/(name+'-pitch.npz'),notes=notes,onsets=onsets,contours=contours,times=times,duration=duration)
    print(name,duration,notes.max(),time.ctime(),flush=True)
for name in sys.argv[1:]:infer(name)
