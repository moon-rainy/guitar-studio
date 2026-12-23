const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
function headstock(selected){
 const gradient=(id,colors,extra='')=>'<linearGradient id="'+id+'" '+extra+'>'+colors.split(' ').map((c,i,a)=>'<stop offset="'+i/(a.length-1)+'" stop-color="#'+c+'"/>').join('')+'</linearGradient>';
 const shape='M166 402 Q165 375 146 354 L131 57 Q130 42 151 40 Q200 34 230 17 Q260 34 309 40 Q330 42 329 57 L314 354 Q295 375 294 402Z';
 return `<svg viewBox="0 0 460 460" width="100%" aria-hidden="true">
 <defs>
 ${gradient('chrome','292e32 b4b5b2 ffffff 838789 3e4145 17181b a4a6a4 fafaf6 56595c')}
 ${gradient('metal','484849 eae9e4 999a99 313336 131518 bbbcb7','x2="0.3" y2="1"')}
 ${gradient('edge','130f0d e4bc80 725034 251711 422719 af804e e8bc80 241b15')}
 ${gradient('wood','241612 563324 3c2119 47271c 301b15 512e20 261512')}
 ${gradient('nut','9f8d70 fff6db e2d7bb 91826e','x2="0" y2="1"')}
 <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".44 .014" numOctaves="4" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
 <filter id="shine" x="-100%" width="300%"><feGaussianBlur stdDeviation="4"/></filter>
 <clipPath id="board"><path d="${shape}"/></clipPath>
 <g id="peg">
 <rect x="-54" y="-7" width="49" height="14" rx="3" fill="url(#metal)"/>
 <path d="M-45 -10 L-57 -26 Q-61 -30 -72 -25 Q-80 0 -72 25 Q-61 30 -57 26 L-45 10Z" fill="url(#chrome)" stroke="#16171a" stroke-width="2"/>
 <path d="M-72 -24 Q-65 -28 -58 -24 L-48 -10" fill="none" stroke="white"/>
 <rect x="-51" y="-10" width="8" height="20" rx="2" fill="url(#metal)"/>
 </g>
 <g id="post">
 <circle r="23" cy="3" fill="#140b08"/>
 <circle r="22" fill="url(#metal)" stroke="#232224"/>
 <path d="M-18 0 -9 -16 9 -16 18 0 9 16 -9 16Z" fill="url(#chrome)" stroke="#333"/>
 <circle r="13" fill="url(#metal)" stroke="#151416" stroke-width="2"/>
 <circle r="9" fill="url(#chrome)"/><circle r="6" fill="url(#metal)"/>
 </g>
 </defs>
 ${repeat(6,i=>`<use href="#peg" transform="translate(${i<3?169:291} ${pos(i)}) scale(${i<3?1:-1} 1)"/>`)}
 <rect x="164" y="388" width="132" height="90" fill="#201716" stroke="url(#edge)" stroke-width="5"/>
 <path d="${shape}" fill="url(#wood)" stroke="#130f0d" stroke-width="11"/>
 <path d="${shape}" fill="none" stroke="url(#edge)" stroke-width="6"/>
 <g clip-path="url(#board)"><rect width="460" height="460" filter="url(#grain)" opacity=".42" style="mix-blend-mode:overlay"/></g>
 <path d="M230 46l6 16 -6 16 -6 -16Z M220 60l5 12 -11 -8Z M240 60l-5 12 11 -8Z" fill="#ebd9b4"/>
 <rect x="162" y="394" width="136" height="18" rx="3" fill="url(#nut)" stroke="#181412"/>
 ${repeat(6,i=>`<use href="#post" x="${i<3?169:291}" y="${pos(i)}"/>`)}
 ${repeat(6,i=>{
 const left=i<3, x=180+20*i,y=pos(i),active=i===selected;
 const line='M'+(left?169:291)+' '+y+' l'+(left?10:-10)+' -3 L'+x+' 398V465';
 return `<path d="${line}" transform="translate(2 2)" stroke="#100904" stroke-width="4" fill="none"/>
 <g class="wire ${active?'active':''}"><path d="${line}" stroke="#bdff60" stroke-width="10" fill="none" filter="url(#shine)"/>
 <path d="${line}" stroke="#ded5bf" stroke-width="${3.3-i*.42}" fill="none"/>
 <path d="${line}" stroke="#746653" stroke-width=".8" stroke-dasharray="1 1" fill="none"/></g>`
 })}
 </svg>`
}
function pos(i){return 102+98*(i<3?2-i:i-3)}
function dial(cents){
 const angle=Math.max(-60,Math.min(60,cents*1.2));
 return `<svg viewBox="0 0 480 195" width="100%" aria-hidden="true">
 ${repeat(61,i=>`<path transform="rotate(${2*i-60} 240 247)" d="M240 44v${i%6?10:21}" stroke="${Math.abs(i-30)<=3?'var(--green)':i%6?'#545959':'#959c9a'}" stroke-width="${i%6?1.6:2.5}" stroke-linecap="round"/>`)}
 ${[-50,-25,0,25,50].map(v=>`<text x="${240+224*Math.sin(v*Math.PI/150)}" y="${252-224*Math.cos(v*Math.PI/150)}" fill="${v?'#a4aaa8':'var(--green)'}" font-size="15" text-anchor="middle">${v>0?'+':''}${v}</text>`).join('')}
 <g transform="rotate(${angle} 240 247)"><path d="M240 40v42" stroke="var(--green)" stroke-width="5" stroke-linecap="round"/><path d="M233 87h14l-7 10Z" fill="var(--green)"/></g></svg>`
}
