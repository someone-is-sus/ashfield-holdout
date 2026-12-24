/* ================= tiredness ================= */
// Every survivor carries tiredness (s.fat, 0-100) between runs. Walking, fighting and carrying a full bag tire you out;
// driving barely does. Past half, you move slower, recover stamina slower and have less of it. Rest at the base brings it down.
const FAT_GO=85; // too tired to go out at or above this
function canGo(s){return !s.ran&&(s.fat||0)<FAT_GO}
function fatK(){const f=(RUN.P.fat||0)/100;return Math.max(0,(f-.5)*2)} // 0 until half tired, 1 when exhausted
function fatSpd(){return 1-.3*fatK()}
function fatStCap(){return (RUN.P.stMax||100)*(1-.45*fatK())}
function fatTick(dt){
  const P=RUN.P,s=RUN.who;if(RUN.ending)return;const before=P.fat||0;
  let r=RUN.inVan?.035:P.moving?.16:.04;
  if(!RUN.inVan)r*=1+.5*Math.min(1,bagUsed()/Math.max(1,RUN.cap));
  if(hasT(s,'marathoner'))r*=.75;if(hasT(s,'asthmatic'))r*=1.15;
  P.fat=Math.min(100,before+r*dt);
  if(before<70&&P.fat>=70)msg(`${s.first} is getting tired. Think about heading home.`,3);
  if(before<100&&P.fat>=100)msg(`${s.first} is exhausted: slow and short of breath. Get home.`,3.5);
}
function restOf(s){return (s.ran?35:70)+5*(S.fac.beds||0)+3*(S.fac.kitchen||0)+(S.morale>65?5:0)}
