/* World x (right), y (up), z (toward camera). */
window.SeaSwim = class SeaSwim {
 constructor(random=Math.random) {
   this.random=random;this.x=-.65;this.y=.18;this.z=.35;this.vx=0;this.vy=0;this.vz=0;
   this.width=3.5;this.height=2.3;this.yaw=0;this.phase=0;this.effort=.45;this.manual=false;this.clock=0;
   this.wander();
 }
 limit(x,a,b){return Math.max(a,Math.min(b,x));}
 setBounds(w,h){
   this.width=w;this.height=h;
   this.x=this.limit(this.x,-w,w);this.tx=this.limit(this.tx,-w,w);
   this.y=this.limit(this.y,-h,h);this.ty=this.limit(this.ty,-h,h);
 }
 wander(){
   const R=this.random;const sign=this.x>0?-1:1;
   this.tx=sign*this.width*(.38+.49*R());this.ty=(R()-.5)*this.height*1.26;
   this.tz=this.z<-.65?.65+R()*.85:-1.25-R()*1.42;
   this.manual=false;this.clock=0;
 }
 command(x,y,z=0){
   this.tx=this.limit(x,-this.width,this.width);this.ty=this.limit(y,-this.height,this.height);
   this.tz=this.limit(z,-2.9,1.55);this.manual=true;this.clock=0;
 }
 step(dt){
   dt=this.limit(dt,0,.05);this.clock+=dt;
   const dx=this.tx-this.x,dy=this.ty-this.y,dz=this.tz-this.z,d=Math.hypot(dx,dy,dz);
   const v=Math.hypot(this.vx,this.vy,this.vz);
   let arrived=false;
   if((d<.18&&v<.44)||(!this.manual&&this.clock>9.5)){
     arrived=this.manual;this.wander();
   }
   const drive=(this.manual?2.12:1.32)*(.69+.31*Math.max(0,Math.cos(this.phase*2)));
   const ratio=Math.min(drive/Math.max(.001,d),1.85);
   const response=1-Math.exp(-dt*2.95);
   this.vx+=(dx*ratio-this.vx)*response;
   this.vy+=(dy*ratio-this.vy)*response;
   this.vz+=(dz*ratio-this.vz)*response;
   this.x+=this.vx*dt;this.y+=this.vy*dt;this.z+=this.vz*dt;
   this.speed=Math.hypot(this.vx,this.vy,this.vz);
   if(Math.hypot(this.vx,this.vz)>.11){
     const next=Math.atan2(this.vx,this.vz);
     let delta=Math.atan2(Math.sin(next-this.yaw),Math.cos(next-this.yaw));
     this.yaw+=delta*(1-Math.exp(-dt*3.1));
   }
   this.phase+=dt*(3.4+2.7*this.speed);
   this.effort+=(this.limit(this.speed/1.25,.16,1)-this.effort)*response;
   this.kick=Math.sin(this.phase)*this.effort;
   this.lean=this.effort*.95;
   return arrived;
 }
};
