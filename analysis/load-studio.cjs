// Reuse the same score loader for analysis, export and regression tests.
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const root=path.resolve(__dirname,'..')

function loadStudio({review=false,grips=false}={}){
 const sandbox={paths:{},window:{},base:[40,45,50,55,59,64]}
 vm.createContext(sandbox)
 const files=[
  'src/js/songs','data/solo-data','data/solo-live','src/js/sunny','data/pop-songs',
  'data/score-tokyo',...[0,1,2,3,4].map(i=>'data/score-pop'+i)
 ]
 if(review||grips)files.push('data/score-review','data/recovered')
 if(grips)files.push('data/fingerings')
 files.push('src/js/studio-library')
 for(const name of files){
  const filename=path.join(root,name+'.js')
  vm.runInContext(fs.readFileSync(filename,'utf8'),sandbox,{filename})
 }
 return {sandbox,studio:vm.runInContext('studioLibrary',sandbox)}
}

module.exports={loadStudio,root}
