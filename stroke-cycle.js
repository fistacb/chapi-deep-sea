window.ChapiStrokes=class ChapiStrokes{
 constructor(random=Math.random){
  this.random=random;this.style=this.pick();this.cycles=this.bout();this.phase=0;
 }
 pick(){return this.random()<.5?'breast':'crawl';}
 bout(){return 2+Math.floor(this.random()*3);}
 advance(dt,stylesReady){
  if(!stylesReady.includes(this.style)){
   if(!stylesReady.length)return;
   this.style=stylesReady[0];this.phase=0;
  }
  this.phase+=dt/(this.style==='breast'?1.82:1.37);
  if(this.phase>=1){
   this.phase%=1;
   if(--this.cycles<=0){
    const next=this.pick();
    if(stylesReady.includes(next))this.style=next;
    this.cycles=this.bout();
    this.phase=0;
   }
  }
 }
 sample(){const frame=Math.min(7,Math.floor(this.phase*8));return {style:this.style,frame,page:frame>>1};}
};
