"""Map Basic Pitch frames to standard tuning. Preserve onset offsets and separate releases."""
from pathlib import Path
import numpy as np, json, sys, itertools
from scipy.signal import find_peaks
from scipy.ndimage import uniform_filter1d
import soundfile as sf

root=Path(__file__).resolve().parents[1]
folder=root/'local-audio'
opens=[0,64,59,55,50,45,40]

def candidates(name):
    data=np.load(folder/(name+'-pitch.npz'))
    n,o,c,t=[data[key] for key in ['notes','onsets','contours','times']]
    audio,sr=sf.read(folder/(name+'-guitar.flac'),dtype='float32')
    audio=audio.mean(1)
    dur=float(data['duration'])
    smooth=uniform_filter1d(n,3,axis=0)
    notes=[]
    for k in range(19,64):
        a=smooth[:,k]
        starts=find_peaks(o[:,k],distance=6,height=.39,prominence=.07)[0]
        last=-100
        for j in starts:
            if t[j]>dur-.05:break
            val=a[j:j+9].max()
            old=a[max(0,j-6):max(1,j-1)].min()
            if val<.35 or o[j,k]<.48 and val<.55:continue
            if val-old<.135 and o[j,k]<.68:continue
            if k>55 and val<.48:continue
            if j-last<7 or (old>.45 and o[j,k]<.72):continue
            if a[j:j+10].mean()<.26:continue
            end=j+4
            while end<len(a)-3 and a[end:end+3].mean()>.295 and end-j<320:end+=1
            if end-j<5:continue
            # Interpolate the vibrato contour locally in 1/3-semitone bins.
            w=c[j:end,3*k-2:3*k+3]
            bends=(w@np.arange(-2,3)/np.maximum(.01,w.sum(1)))*33.333
            bends=np.clip(bends-bends.mean(),-52,52)
            curve=np.rint(bends[::4]).astype(int).tolist() if len(bends)>10 and bends.std()>5 else []
            strength=float(.58*val+.42*o[j,k])
            notes.append([round(float(t[j]),3),k+21,round(min(dur,float(t[end])),3),strength,curve])
            last=j
    groups=[]
    for v in sorted(notes):
        if not groups or v[0]-groups[-1][0][0]>.052:groups.append([])
        groups[-1].append(v)
    output=[]
    for group in groups:
        group=[v for v in group if not any(v[1]-u[1] in (12,19,24) and v[3]<.65 and u[3]>v[3]+.17 for u in group)]
        if not group:continue
        start=group[0][0]
        amp=np.max(abs(audio[int(start*sr):int((start+.12)*sr)]))
        if amp<.008:continue
        output.append((start,group,float(amp)))
    if name=='pop0':
        # Audited arpeggio in the exposed intro. Keep measured onsets, not a quantized grid.
        corrected={}
        phrase=[42,49,54,61,56,54]*2+[51,53,54,61,54,53]*2
        for start,group,amp in output:
            if start>=16.8:break
            i=round((start-.855)*3)
            target=.855+i/3
            matches=[v for v in group if v[1]==phrase[i%24]]
            if matches and abs(start-target)<.11:
                if i not in corrected or abs(start-target)<abs(corrected[i][0]-target):
                    corrected[i]=(matches[0][0],matches,amp)
        if len(corrected)==48:
            output=list(corrected.values())+[v for v in output if v[0]>=16.8]
    return output,dur

def fingering(group,active,center):
    group=sorted(group,key=lambda v:-v[3])[:6]
    while group:
        opts=[[(s,v[1]-opens[s]) for s in range(1,7) if 0<=v[1]-opens[s]<=20] for v in group]
        best=None
        for frets in itertools.product(*opts):
            if len(set(s for s,f in frets))!=len(frets):continue
            held=[f for s,f in frets if f]
            span=max(held)-min(held) if held else 0
            if span>4:continue
            penalty=span*1.2
            remaining=[v[2][1] for st,v in active.items() if st not in {s for s,f in frets} and v[2][1]]
            reach=held+remaining
            if reach:penalty+=2.5*max(0,max(reach)-min(reach)-4)
            for v,(s,f) in zip(group,frets):
                penalty+=.24*f+(.6*abs(f-center) if f else .1)
                if s in active and active[s][0]!=v[1]:penalty+=2.2
                if any(p==v[1] and st!=s for st,(p,_,_) in active.items()):penalty+=6
            if best is None or penalty<best[0]:best=(penalty,frets)
        if best:return list(zip(group,best[1]))
        group.pop()
    return []

def convert(name):
    groups,dur=candidates(name)
    level=np.percentile([amp for _,_,amp in groups],75)
    out=[];center=3;active={}
    for start,group,amp in groups:
        active={s:v for s,v in active.items() if v[1]>start}
        voices=fingering(group,active,center)
        if name=='pop2' and start<1.6 and len(group)==1:
            pos={41:(6,1),48:(5,3),55:(3,0),57:(3,2),65:(1,1)}
            if group[0][1] in pos:voices=[(group[0],pos[group[0][1]])]
        if not voices:continue
        held=[f for _,(_,f) in voices if f]
        if held:center=.5*center+.5*np.mean(held)
        position=max(1,min(min(held,default=1),max(max(held,default=1)-3,round(center)-1)))
        if held and max(held)<=4:position=1
        notes=[]
        for (time,midi,end,conf,curve),(s,f) in voices:
            if s in active:
                prev=active[s][2]
                prev[4]=round(max(.035,time-prev[7]),3)
            finger=int(min(4,max(1,f-position+1))) if f else 0
            v=[s,f,finger,round(time-start,3),round(end-time,3),round(conf,2),curve,time]
            notes.append(v)
            active[s]=(midi,end,v)
        vol=round(min(1,max(.24,(amp/level)**.55)),2)
        out.append([start,notes,vol,int(len(voices)<len(group) or min(v[5] for v in notes)<.64)])
    for _,vs,_,_ in out:
        for v in vs:v.pop()
    output=dict(duration=round(dur,3),events=out)
    (root/'data'/('score-'+name+'.js')).write_text('window.recordingScores??={};window.recordingScores.'+name+'='+json.dumps(output,separators=(',',':'))+'\n')
    print(name,len(out),sum(len(v) for _,v,_,_ in out),out[0][0],out[-1][0],flush=True)
for name in sys.argv[1:]:convert(name)
