"""Compare two TAB exports. Differences mark places to listen, not ground truth."""
from pathlib import Path
import csv
from collections import Counter
root=Path(__file__).resolve().parents[1]
def load(path):
    with path.open(encoding='utf-8-sig') as stream:
        return list(csv.reader(stream))[1:]
old=load(root/'local-audio/before.csv')
new=load(root/'exports/Do-Me-Baby-Solo.csv')
pairs=[]
left=set(range(len(old)))
right=set(range(len(new)))
# Prefer the same pitch within 80 ms. Only then pair other pitches within 55 ms.
for same,limit in [(True,.08),(False,.055)]:
    candidates=[]
    for i in left:
        for j in right:
            if (old[i][3]==new[j][3])!=same:continue
            delta=abs(float(old[i][1])-float(new[j][1]))
            if delta<=limit:candidates.append((delta,i,j))
    for delta,i,j in sorted(candidates):
        if i not in left or j not in right:continue
        left.remove(i)
        right.remove(j)
        if not same:pairs.append(('改音候选',old[i],new[j]))
        elif delta>=.035:pairs.append(('时间微调',old[i],new[j]))
blank=['']*10
pairs.extend(('旧谱独有',old[i],blank) for i in left)
pairs.extend(('新谱独有',blank,new[j]) for j in right)
with (root/'exports/Solo-changes.csv').open('w',encoding='utf-8-sig',newline='') as out:
    w=csv.writer(out)
    w.writerow(['乐句','对照结果','旧时间秒','旧音','新时间秒','新音','新弦','新品','分轨复核'])
    for kind,a,b in sorted(pairs,key=lambda p:float(p[2][1] or p[1][1])):
        w.writerow([b[0] or a[0],kind,a[1],a[3],b[1],b[3],b[4],b[5],b[-1]])
print(Counter(p[0] for p in pairs))
