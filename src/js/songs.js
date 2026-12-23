const pages=['调音器','练习室','学习记录','歌曲练习']
paths.music='M9 17V5l12-2v12 M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0 M21 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0'
const shapes={
 C:['x32010','032010'],G:['320003','210003'],Fmaj7:['xx3210','003210']
}
// Each phrase has eight beats. A pair of digits within a beat represents eighth notes.
const library=[
 ['欢乐颂','贝多芬',[
 ['33455432','CCGC'],['1123322-','CCGG'],['33455432','CCGC'],['1123211-','CCGC'],
 [['2','2','3','1','2','34','3','1'],'GCGC'],[['2','34','3','2','1','2','L','-'],'GCGG'],['33455432','CCGC'],['1123211-','CCGC']]],
 ['小星星','法国民谣',[
 ['1155665-','CCFC'],['4433221-','FCGC'],['5544332-','CFCG'],['5544332-','CFCG'],['1155665-','CCFC'],['4433221-','FCGC']]],
 ['两只老虎','法国民谣',[
 ['12311231','CCCC'],['345-345-','CGCG'],[['56','54','3','1','56','54','3','1'],'GCGC'],['1L1-1L1-','GCGC']]]
]
const tunes=library.map(([title,author,lines])=>({title,author,beats:lines.flatMap(([notes,chords])=>Array.from(notes,(note,i)=>({note,ch:chords[i>>1]==='F'?'Fmaj7':chords[i>>1]})))}))

function pauseSong(){window.pauseStudio?.()}
function songs(){
 const id=location.hash.slice(1)
 let saved
 try{saved=localStorage.getItem('studioSong')}catch{}
 const to=studioLibrary.menu.some(([key])=>key===id)?id:saved||'putong'
 location.replace('solo.html#'+to)
}
