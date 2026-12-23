"""Cross-check uncertain attacks against measured guitar, parallel passages and local harmony."""
from pathlib import Path
import json, subprocess, csv
import numpy as np
import soundfile as sf
from scipy.signal import find_peaks

root=Path(__file__).resolve().parents[1]
scores=json.loads(subprocess.check_output(['node',str(root/'analysis/export-context.cjs')]))
# Matching passages in seconds, trimmed before arrangement changes.
pairs={'pop0':[(.85,8.85,8),(16.85,48.85,32),(48.85,190.85,32),(80.85,222.85,81)],
       'pop1':[(12.64,89.56,49),(64.95,138.79,24.5),(12.64,163.41,24.5)],
       'pop2':[(19.69,41.26,21),(41.26,135.65,83)],
       'pop3':[(12.66,36.37,23),(36.37,89.7,23),(63.03,113.4,23),(113.4,137.11,23)],
       'pop4':[(78.17,112.46,28)],'tokyo':[(.81,8.45,7.5)]}
names='C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split()
def note(p):return names[p%12]+str(p//12-1)
def timeline(t):
    minutes,cs=divmod(int(t*100+.500001),6000)
    return f'{minutes}:{cs//100:02d}.{cs%100:02d}'
def color(p,ch,pcs):
    degree=(p-pcs[0])%12
    label=['根音','小二度','大二度','小三度','大三度','纯四度','增四度','纯五度','小六度','大六度','小七度','大七度'][degree]
    if degree in (2,5,9):
        role={2:'九音',5:'十一音',9:'十三音'}[degree]
        return '按参考和弦 '+ch+'，与根音相隔'+label+'（按八度折算），可作'+role+'，也可能只是旋律经过'
    return '与 '+ch+' 根音相隔'+label+'（按八度折算），可听它是否向邻近和弦音解决'
result={}
report=[]
for key,score in scores.items():
    data=np.load(root/'local-audio'/f'{key}-pitch.npz')
    N,O,T=[data[x] for x in ('notes','onsets','times')]
    audio,sr=sf.read(root/'local-audio'/f'{key}-guitar.flac',dtype='float32')
    audio=audio.mean(1)
    events=score['events']
    stamps=np.array([e['t'] for e in events])
    def near(t,w):
        return events[np.searchsorted(stamps,t-w):np.searchsorted(stamps,t+w)]
    def played(t,p,w=.11):
        return any(v[0]==p for e in near(t,w) for v in e['vs'])
    def parallel(t):
        for a,b,size in pairs[key]:
            for x,y in [(a,b),(b,a)]:
                if x<=t<x+size:yield t-x+y
    def evidence(t,p):
        k=p-21
        j=np.searchsorted(T,t)
        n=N[max(0,j-2):j+12,k]
        o=O[max(0,j-5):j+6,k]
        x=audio[int(t*sr):int((t+.163)*sr)]
        if len(x)<100 or abs(x).max()<.006:return False
        spectrum=abs(np.fft.rfft(x*np.hanning(len(x)),32768))
        f=440*2**((p-69)/12)*32768/sr
        peak=max(spectrum[round(f*.976):round(f*1.024)+1])
        return bool(n.max()>.4 and n.mean()>.22 and o.max()>.32 and peak>.11*spectrum.max())
    def anchors(t,p,sign):
        for e in sorted(near(t,.85),key=lambda e:abs(e['t']-t)):
            if (e['t']-t)*sign<.055:continue
            pitches=[v[0] for v in e['vs'] if abs(v[0]-p)<=4]
            if pitches:return min(pitches,key=lambda m:abs(p-m))
    reviews={}
    for e in events:
        if not e['review']:continue
        t=e['t']
        for p,s,f,c,d,length in e['vs']:
            if c is not None and c>=.64 and any(v[3]<.64 for v in e['vs']):continue
            a,b=anchors(t,p,-1),anchors(t,p,1)
            supported=evidence(t+d,p)
            same=next((u for u in parallel(t) if played(u,p,.115)),None)
            reasons=[]
            if same is not None:reasons.append(timeline(same)+' 附近的对应乐句也有 '+note(p))
            if p%12 in e['pcs']:
                degree=(p-e['pcs'][0])%12
                label={0:'根音',3:'小三音',4:'大三音',6:'减五音',7:'五音',10:'小七音',11:'大七音'}.get(degree,'和弦音')
                reasons.append('与 '+e['ch']+' 的'+label+'吻合')
            if a and b and 0<abs(a-p)<=2 and 0<abs(p-b)<=2:
                line=' → '.join(map(note,[a,p,b]))
                if a==b:reasons.append(line+' 构成邻音走向')
                elif (p-a)*(b-p)>0:reasons.append(line+' 形成级进')
            if a and b and a+b==2*p and abs(a-p)==1:
                reasons.append('半音经过音，保留中间的色彩变化')
            if supported:reasons.append('分轨有对应起音和基频')
            resolved=(supported and len(reasons)>=2) or (same is not None and len(reasons)>=2)
            if p%12 not in e['pcs']:reasons.append(color(p,e['ch'],e['pcs']))
            if not reasons:reasons=['分轨与前后音不足以定音，暂留原识别结果']
            status='推定保留' if resolved else '待核对'
            reviews.setdefault(str(round(t*1000)),{})[s]=[status,'。'.join(reasons)]
            report.append([score['title'],e['row'],timeline(t+d),note(p),s,f,e['ch'],status,'。'.join(reasons)])
    additions=[]
    # Lower the onset threshold only when a corresponding phrase, an adjacent attack
    # and the actual recording support the same pitch. Never copy a silent passage.
    for src in events:
        for t in parallel(src['t']):
            if near(t,.095) or key=='tokyo' or (key=='pop0' and t<16.8):continue
            for p,s,f,c,d,length in src['vs']:
                if c is None or c<.61:continue
                k=p-21
                lo,hi=np.searchsorted(T,[t-.115,t+.115])
                peaks=find_peaks(O[lo:hi,k],height=.33,prominence=.065)[0]+lo
                if not len(peaks):continue
                j=max(peaks,key=lambda j:O[j,k])
                u=round(float(T[j]),3)
                if near(u,.09) or played(u,p,.17) or any(abs(u-m[0])<.1 for m in additions):continue
                if N[j:j+8,k].max()-N[j-6:j,k].min()<.15 or not evidence(u,p):continue
                around=near(u,.85)
                if not around or not any(played(src['t']+e['t']-u,v[0],.12) for e in around for v in e['vs']):continue
                if any(e['t']<u and v[1]==s and e['t']+v[4]+v[5]>u+.03 for e in around for v in e['vs']):continue
                end=j+4
                while end<len(T)-2 and N[end:end+3,k].mean()>.29 and end-j<85:end+=1
                dur=min(float(T[end]-T[j]),min([e['t']-u for e in near(u+.55,.55) if any(v[1]==s for v in e['vs'])]+[1]))
                if dur<.065:continue
                why='对应乐句 '+timeline(src['t'])+' 有 '+note(p)+'，相邻音型吻合，分轨也有较弱起音和对应基频'
                harmony,pcs=next((c,pcs) for ts,c,pcs in reversed(score['harmony']) if ts<=u)
                why+='。'+(color(p,harmony,pcs) if p%12 not in pcs else '这个音也是 '+harmony+' 的和弦内音')
                additions.append([u,s,f,round(dur,3),why,src['t']])
                report.append([score['title'],int(np.searchsorted(score['times'],u,side='right')),timeline(u),note(p),s,f,harmony,'推定补音',why])
    result[key]=dict(reviews=reviews,additions=sorted(additions))
    print(key,len(reviews),sum(v[0]=='推定保留' for r in reviews.values() for v in r.values()),len(additions),flush=True)
(root/'data/score-review.js').write_text('window.scoreReview='+json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')
with (root/'exports/音符校订.csv').open('w',encoding='utf-8-sig',newline='') as stream:
    w=csv.writer(stream)
    w.writerow(['曲名','乐句','录音时间','音名','弦','品','参考和弦','处理','依据'])
    w.writerows(sorted(report,key=lambda r:(r[0],r[1],r[2])))

