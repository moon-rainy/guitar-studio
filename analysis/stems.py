"""python analysis/stems.py MODEL_FOLDER [pop2 ...]"""
from pathlib import Path
import hashlib, subprocess, sys, time
import numpy as np
import torch, soundfile as sf
from demucs.apply import apply_model
from demucs.pretrained import get_model

folder = Path(__file__).resolve().parents[1] / 'local-audio'
repo = Path(sys.argv[1])
weight = repo / '5c90dfd2-34c22ccb.th'
assert hashlib.sha256(weight.read_bytes()).hexdigest() == '34c22ccb381c6f9fdbf324f04e1e2fe21aaaf293f5ded163a162697ff9a02ddd'
model = get_model('5c90dfd2', repo=repo).eval()
torch.set_num_threads(6)
@torch.no_grad()
def split(name):
    print('start',name,time.ctime(),flush=True)
    raw = subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(folder/(name+'.mp3')),'-ar','44100','-ac','2','-f','f32le','-'])
    x = torch.from_numpy(np.frombuffer(raw, dtype='<f4').copy().reshape(-1,2).T)
    ref = x.mean(0)
    stems = apply_model(model, ((x-ref.mean())/ref.std())[None], shifts=0, overlap=.2)[0]*ref.std()
    g = stems[model.sources.index('guitar')]
    for kind,v in [('guitar',g),('backing',x-g)]:
        sf.write(folder/(name+'-'+kind+'.flac'),(v*.95/v.abs().max()).T.numpy(),44100,subtype='PCM_16')
    print('done',name,time.ctime(),flush=True)
for name in sys.argv[2:]:split(name)
