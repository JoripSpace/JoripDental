import {FIELD} from './field.js'
const HEAD='#version 300 es\nprecision highp float;\n'

export const SOLID_V=HEAD+`
layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNor;
uniform mat4 uView;uniform mat4 uModel;uniform vec2 uShift;uniform vec4 uPlace;
out vec3 vP;out vec3 vN;out vec3 vW;
void main(){
 vP=aPos;
 vec3 p=(aPos-vec3(0.,.4,0.))*uPlace.w+vec3(0.,.4,0.)+uPlace.xyz;
 vec4 w=uModel*vec4(p,1.);vW=w.xyz;vN=mat3(uModel)*aNor;
 gl_Position=uView*w;gl_Position.xy+=uShift*gl_Position.w;
}`

export const SOLID_F=HEAD+`
in vec3 vP;in vec3 vN;in vec3 vW;out vec4 frag;
uniform mat4 uView;uniform mat4 uModel;uniform vec3 uEye;uniform vec3 uEyeIn;
uniform float uCut,uRot,uBreak,uFill,uGone,uTime,uShell;uniform int uPart,uKind;
${FIELD}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float rough(vec3 p){return noise(p.xy*7.+p.z*3.)*.6+noise(p.xy*17.-p.z*9.)*.4-.5;}
float decay(vec3 p,float n){return length(vec3(p.x-.2,(p.y-.88)*.85,p.z*.75))-uRot+n*.16*min(1.,uRot*2.);}
float top(vec3 p){return mix(1.6,.27+.1*sin(p.x*4.+p.z*2.)+.07*sin(p.z*5.-1.)-.1*p.x,uBreak);}
vec3 sky(vec3 r){
 vec3 c=mix(vec3(.98,.68,.62),vec3(1.,.95,.93),smoothstep(-.6,.6,r.y));
 float key=smoothstep(.30,.24,abs(r.x+.48))*smoothstep(.42,.34,abs(r.y-.45))*step(0.,r.z);
 float strip=smoothstep(.10,.05,abs(r.x-.72))*smoothstep(.7,.5,abs(r.y-.1));
 return c+vec3(2.6)*key+vec3(1.3)*strip;
}
vec3 light(vec3 base,vec3 n,vec3 v,float gloss,float metal){
 float d=.5+.5*dot(n,normalize(vec3(-.55,.75,.75))),nv=max(dot(n,v),0.);
 vec3 warm=mix(vec3(1.,.83,.78),vec3(1.04,1.02,1.),smoothstep(-.9,.6,n.y));
 vec3 lit=base*warm*(.7+.38*d*d),ref=sky(reflect(-v,n));
 float f=mix(.035+.5*pow(1.-nv,4.),1.,metal);
 return mix(lit+ref*f*gloss,base*ref*(.35+.65*d),metal);
}
const vec3 GOLD=vec3(.98,.72,.3);
bool inlay(vec3 p){return abs(p.x-.2)<.27+.16*(p.y-.45)&&p.y>.44&&abs(p.z)<.4;}
void main(){
 vec3 eyeW=normalize(uEye-vW),n=normalize(vN),col;
 gl_FragDepth=gl_FragCoord.z;
 if(uPart==2){
  vec3 base=vP.y>.0?vec3(.78,.76,.78):vec3(.5,.51,.57);
  frag=vec4(light(base,gl_FrontFacing?n:-n,eyeW,1.,.75),1.);return;
 }
 if(uPart==1){
  if(vP.y<.02+.05*cos(vP.x*4.))discard;
  frag=vec4(gl_FrontFacing?light(vec3(.985,.975,.965),n,eyeW,1.5,0.):vec3(.72,.5,.46),1.);return;
 }
 float melt=noise(vP.xy*9.+vP.z*7.)*.7+noise(vP.zy*21.)*.3;
 if(uGone>0.&&melt<uGone*1.15)discard;
 float edge=uGone>0.?smoothstep(.12,.0,melt-uGone*1.15):0.;
 if(gl_FrontFacing){
  if(vP.z>uCut||vP.y>top(vP))discard;
  float neck=smoothstep(-.1,-.02,vP.y+.07*cos(vP.x*3.6)),line=1.-smoothstep(0.,.03,abs(vP.y+.06+.07*cos(vP.x*3.6)));
  vec3 crown=mix(vec3(.985,.955,.915),vec3(.93,.95,.98),smoothstep(.6,.95,vP.y)*.6);
  vec3 stem=vec3(1.,.93,.79)*(1.-.06*noise(vec2(atan(vP.z,vP.x)*9.,vP.y*2.)));
  float dark=max(relief(vP),0.)*2.3,r=rough(vP),q=decay(vP,r);
  vec3 base=mix(stem,crown,neck)*(1.-dark*vec3(.55,.75,.9));base*=1.-.16*line;
  float gloss=mix(.35,1.35,neck),metal=0.;
  float bad=smoothstep(.05,-.03,q)*step(.001,uRot);
  bool filled=uFill>0.&&uKind<3&&vP.y<mix(.3,1.1,uFill);
  base=mix(base,mix(vec3(.66,.43,.25),vec3(.36,.2,.12),smoothstep(0.,-.2,q)),bad);gloss*=1.-.75*bad;
  if(filled&&uKind==1&&decay(vP,0.)<.03){base=vec3(.99,.975,.95);gloss=1.5;}
  if(uFill>0.&&uKind==3&&vP.y<mix(-1.7,1.2,uFill)&&bad>0.){base=vec3(.9,.92,.95);gloss=.6;}
  if(filled&&uKind==2){if(inlay(vP)){base=GOLD;metal=1.;}else if(bad>0.){base=crown;gloss=1.35;}}
  col=light(base,n,eyeW,gloss,metal);
 }else{
  // 뒷면이 보이는 점은 잘린 자리다. 시선이 잘린 면과 만나는 곳을 찾아 속을 칠한다.
  vec3 ray=normalize(vP-uEyeIn);
  float a=uEyeIn.z>uCut?(uCut-uEyeIn.z)/ray.z:-1.,b=a,d;
  bool roof=false;vec3 q=uEyeIn+ray*a;
  if(uBreak>.01){
   // 무너진 윗면은 높이가 고르지 않아서 시선을 따라가며 처음 닿는 곳을 찾는다.
   float end=length(vP-uEyeIn),from=max(a,ray.y<0.?(mix(1.6,.55,uBreak)-uEyeIn.y)/ray.y:end-3.),gap=(end-from)/28.;
   if(gap<=0.)discard;
   b=from;q=uEyeIn+ray*b;
   if(max(tooth(q),q.y-top(q))>0.){
    bool hit=false;
    for(int i=0;i<28;i++){b+=gap;q=uEyeIn+ray*b;if(max(tooth(q),q.y-top(q))<0.){hit=true;break;}}
    if(!hit)discard;
    for(int i=0;i<6;i++){gap*=.5;q=uEyeIn+ray*(b-gap);if(max(tooth(q),q.y-top(q))<0.)b-=gap;}
    q=uEyeIn+ray*b;roof=true;
    if(q.y<top(q)-.03)discard;
   }
  }
  if(!roof&&vP.z>uCut)discard;
  d=tooth(q);
  if(d>.012)discard;
  float soft=pulp(q),r=rough(q),bad=decay(q,r),thick=.21*smoothstep(-.14,.3,q.y),in_=-d;
  float grain=noise(vec2(atan(q.y-.15,q.x)*42.,length(q.xy)*2.5));
  vec3 inner=vec3(1.,.84,.56)*(.94+.1*grain),shell=mix(vec3(.88,.93,.985),vec3(1.),smoothstep(0.,.2,in_))*(.97+.04*noise(vec2(in_*60.,q.x*3.)));
  float w=fwidth(in_)*1.2+.004;
  vec3 base=mix(shell,inner,smoothstep(thick-w,thick+w,in_));
  base*=1.-.22*(1.-smoothstep(0.,.022,abs(in_-thick)))*step(.01,thick);
  base*=mix(.86,1.,smoothstep(0.,.035,in_));
  float sick=smoothstep(.45,.7,uRot)*(1.-uFill),beat=.5+.5*sin(uTime*5.);
  vec3 nerve=mix(vec3(.96,.46,.42),mix(vec3(.82,.2,.2),vec3(.95,.31,.27),beat),sick);
  nerve*=.72+.5*smoothstep(0.,-.1,soft)+.12*noise(q.xy*24.);
  base=mix(base,mix(base,vec3(.95,.35,.3),.55),sick*smoothstep(.13,.0,soft));
  base=mix(base,nerve,smoothstep(.006,-.006,soft));
  float in2=smoothstep(.02,-.02,bad)*step(.001,uRot);
  base=mix(base,mix(vec3(.7,.45,.24),vec3(.4,.22,.13),smoothstep(0.,-.26,bad)+.35*r),in2);
  vec3 nn=roof?normalize(vec3(r*.8,1.,noise(q.zx*14.)-.5)):normalize(vec3(-dFdx(soft),0.,0.)*0.+vec3(0.,0.,1.));
  float gloss=.5,metal=0.;
  if(roof){base=mix(vec3(.66,.43,.25),vec3(.42,.24,.15),noise(q.xz*6.))*(.8+.5*noise(q.xz*22.));gloss=.12;}
  if(uFill>0.){
   float clean=decay(q,0.);
   if(uKind==1&&q.y<mix(.3,1.1,uFill)&&clean<.03){base=mix(vec3(.78,.86,.95),vec3(1.,.985,.96),smoothstep(.03,.0,clean));gloss=1.2;}
   if(uKind==2&&q.y<mix(.3,1.1,uFill)){
    if(inlay(q)){base=GOLD;metal=.8;nn=normalize(vec3((q.x-.2)*1.6,(q.y-.62)*1.3,1.));}
    else if(in2>0.){base=in_<thick?shell:inner;}
   }
   if(uKind==3&&q.y<mix(-1.7,1.2,uFill)){
    if(soft<.012)base=q.y<.02?vec3(1.,.5,.36)*(.9+.2*noise(q.xy*30.)):vec3(.9,.92,.95);
    else if(clean<.06)base=vec3(.9,.92,.95);
   }
  }
  vec3 world=normalize(mat3(uModel)*nn);vec4 clip=uView*uModel*vec4(q,1.);
  gl_FragDepth=clip.z/clip.w*.5+.5;
  col=light(base,world,normalize(uEye-(uModel*vec4(q,1.)).xyz),gloss,metal);
 }
 frag=vec4(mix(col,vec3(1.,.95,.8),edge),1.);
}`

export const FLAT_V=HEAD+`
layout(location=0) in vec2 aAt;uniform vec4 uBox;out vec2 vAt;
void main(){vAt=aAt;gl_Position=vec4(uBox.xy+aAt*uBox.zw,.999,1.);}`
export const FLAT_F=HEAD+`
in vec2 vAt;out vec4 frag;uniform float uDark;
void main(){float a=exp(-dot(vAt,vAt)*3.6)*smoothstep(1.,.6,length(vAt))*uDark;frag=vec4(vec3(.42,.06,.1)*a,a);}`

export const FOAM_V=HEAD+`
layout(location=0) in vec4 aSeed;uniform mat4 uView;uniform vec2 uShift;uniform float uTime,uSize,uShow,uPop;out float vA;
void main(){
 float life=fract(uTime*(.035+aSeed.w*.05)+aSeed.x),ang=aSeed.y*6.283+uTime*.12*(aSeed.z-.5),r=1.15+aSeed.z*.85+uPop*.4;
 vec3 p=vec3(cos(ang)*r+sin(uTime*.8+aSeed.x*40.)*.07,-2.2+life*4.6,sin(ang)*r*.8);
 gl_Position=uView*vec4(p,1.);gl_Position.xy+=uShift*gl_Position.w;
 gl_PointSize=uSize*(.05+.17*aSeed.w*aSeed.w)*(1.+uPop*.4)/gl_Position.w;
 vA=smoothstep(0.,.12,life)*smoothstep(1.,.8,life)*uShow;
}`
export const FOAM_F=HEAD+`
in float vA;out vec4 frag;
void main(){
 vec2 p=gl_PointCoord*2.-1.;float r=length(p);if(r>1.)discard;
 float ring=smoothstep(.62,.95,r)*smoothstep(1.,.95,r),shine=smoothstep(.3,.12,length(p-vec2(-.4,-.42)));
 float a=(ring*.75+shine*.95+.12)*vA;frag=vec4(vec3(1.)*a,a);
}`
