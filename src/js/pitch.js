// Normalized squared difference, first strong local minimum.
function pitch(samples,rate){
 const n=Math.min(samples.length>>1,Math.ceil(rate/61)), d=new Float32Array(n);
 let energy=0,sum=0;
 for(let i=0;i<n;i++) energy+=samples[i]*samples[i];
 if(energy/n<0.000012)return 0;
 for(let k=1;k<n;k++){
  let v=0;
  for(let i=0;i<n;i++){const delta=samples[i]-samples[i+k];v+=delta*delta}
  sum+=v;d[k]=v*k/(sum||1);
  if(k>rate/410 && d[k-1]<.16 && d[k]>=d[k-1] && d[k-2]>d[k-1]){
   return rate/(k-1+.5*(d[k-2]-d[k])/(d[k-2]+d[k]-2*d[k-1]));
  }
 }
 return 0
}
if(typeof module!=='undefined')module.exports=pitch
