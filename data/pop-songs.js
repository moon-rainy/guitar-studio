// Each letter is two beats of a simplified accompaniment. Times are MP3 seconds.
// Re-anchor at sections to allow pickups and held endings.
const popSongs=(()=>{
 const street='CCAA CCEE FF EA DDGG', bridge='AGCD FFDGG', hook='CCEE AAEE FFEA DDGG CCEE AAGC FFEA DGAA'
 const season='CCGE ADCE CCEAFGCC', seasonB='AEEE CFDD AAEE FFDD'
 const friend='CCFF CCFF CCFF DDGG',pre='ffCC ffCC ffAA DDGG GG',chorus='CCEE DDGG CCEE DDGG HHee AA DD DD GG'
 const thin='GGBB EEdG CCeA aaDD',thinHook='GGbb EEdG CCbE aaDD'
 const spring='CGAG FEDG CGAG FEDG'
 const rows=[
 ['laojie','老街','李荣浩',0,6,'前奏每拍拨三下，数「一、哒、哒」。遇到低音 C 时用 5 弦 3 品，钢琴低音部分移高了八度。',[
 [.85,'前奏','CCAA CCAA'],[16.85,'主歌一',street],[48.85,'主歌二',street],[80.85,'过渡',bridge],[98.85,'副歌一',hook],[162.85,'间奏','EEAA EEFF EAaG CG'],[190.85,'主歌三',street],[222.85,'过渡',bridge],[240.85,'副歌二',hook],[304.85,'尾奏','CCAA CC'],[316.85]]],
 ['jimo','寂寞的季节','陶喆',1,1,'拇指拨低音，食指拨 3 弦，中指和无名指一起拨 2 弦与 1 弦。',[
 [9.56,'引子','CC'],[12.64,'主歌一',season],[37.25,'主歌二',seasonB+'GG'],[64.95,'副歌一','CGAC FEDG CGAC FGCC'],[89.56,'主歌三',season],[114.18,'主歌四',seasonB],[138.79,'副歌二','CGAC FEDG CGAC FGCC'],[163.41,'尾段',season],[188.02,'尾声','FGCA FFGC CCCC'],[206.48]]],
 ['mingnian','明年依然好时节（纵然我的相思）','许飞',4,3,'拇指拨低音，2、3 弦数字上下对齐时，用中指和食指一起拨。',[
 [.54,'前奏','AGFF AGFF'],[15.78,'主歌','FAGF FDGC CDGC ADDE'],[46.26,'过渡','EAGF EDGC CDGC ADGG'],[78.17,'副歌一',spring+'FF'],[112.46,'副歌二',spring],[142.94,'尾奏','GFE DGC CC'],[158.18]]],
 ['shouzi','瘦子','丁世光',3,0,'这首不用变调夹。看到 × 时用右手掌侧轻贴琴弦止音，再拨竖排数字。',[
 [.81,'前奏','GGBB EEaD'],[12.66,'主歌一',thin],[36.37,'主歌二',thin+'DD'],[63.03,'副歌一',thinHook+'GG'],[89.7,'主歌三',thin],[113.4,'副歌二',thinHook],[137.11,'副歌三','GGBB EEGG CCbE aaDD'],[160.81]]],
 ['putong','普通朋友','陶喆',2,5,'跳过自由速度的前奏，先练 C 和 Fmaj7。Fmaj7 只扫下面四根弦。小调借用和弦用三根细弦弹。',[
 [19.69,'主歌一',friend],[41.26,'主歌二',friend],[62.84,'过渡一',pre],[87.11,'副歌一',chorus],[124.86,'间奏','CCff CCGG'],[135.65,'主歌三',friend],[157.22,'过渡二',pre],[181.49,'副歌二',chorus+'GG'],[221.94,'尾奏','CCff CCFF CCFF CCFF FFCC'],[248.91]]]
 ]
 const map={C:'C',A:'Am7',F:'Fmaj7',G:'G',D:'Dm',E:'Em',a:'Am7',B:'B7',H:'Bm7♭5',b:'Bm7',d:'D',e:'E7',f:'Fm'}
 return rows.map(([id,title,artist,file,capo,tip,parts])=>{
  const beats=[]
  const sections=parts.slice(0,-1).map(([start,name,code],index)=>{
   const end=parts[index+1][0],symbols=code.replaceAll(' ','')
   const len=(end-start)/(symbols.length*2)
   for(let i=0;i<symbols.length*2;i++)beats.push({t:start+len*i,ch:id==='shouzi'&&symbols[i>>1]==='D'?'D':map[symbols[i>>1]],beat:i%4,section:index})
   return {start,name,end}
  })
  return {id,title,artist,file,capo,tip,beats,sections,end:parts.at(-1)[0]}
 })
})()
