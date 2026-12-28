// 치아 모양을 거리 함수로 적는다. FIELD는 그림자 언어(GLSL)용, tooth()는 표면을 만들 때 쓰는 같은 식이다.
export const FIELD=`
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float bend(float y){return .42+.1*sin(clamp((.1-y)/1.8,0.,1.)*2.5);}
float root(vec3 p,float side){
 float r=mix(.41,.085,pow(clamp((.15-p.y)/1.85,0.,1.),.85));
 float d=length(vec2(p.x-side*bend(p.y),p.z*.7))-r,e=max(p.y-.1,-1.6-p.y);
 return length(max(vec2(d,e)+.08,0.))+min(max(d,e)+.08,0.)-.08;
}
float relief(vec3 p){
 float r=p.x*p.x+p.z*p.z;vec2 c=vec2(abs(p.x)-.47,abs(p.z)-.39);
 return smoothstep(.4,.88,p.y)*(.15*exp(-r*2.6)+(.075*exp(-p.x*p.x*80.)+.06*exp(-p.z*p.z*80.))*exp(-r*.7)-.1*exp(-dot(c,c)*9.));
}
float tooth(vec3 p){
 float t=smoothstep(-.2,.55,p.y),w=.79+.21*t-.07*smoothstep(.55,1.,p.y);
 vec3 q=abs(vec3(p.x/w,p.y-.42,p.z/w))-vec3(.55,.16,.43);
 float d=length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-.37;
 d+=relief(p)+.045*exp(-p.x*p.x*55.)*smoothstep(-.1,.5,p.y);
 return smin(d,smin(root(p,1.),root(p,-1.),.16),.24);
}
float stick(vec3 p,vec3 a,vec3 b,float r){vec3 v=p-a,w=b-a;return length(v-w*clamp(dot(v,w)/dot(w,w),0.,1.))-r;}
float pulp(vec3 p){
 vec3 m=vec3(abs(p.x),p.yz);
 float d=(length(m/vec3(.43,.17,.33)-vec3(0.,.5,0.))-1.)*.17;
 d=smin(d,stick(m,vec3(.26,.12,0.),vec3(.34,.42,0.),.05),.1);
 float canal=max(length(vec2(m.x-bend(p.y)*.96,p.z))-mix(.1,.022,clamp((.1-p.y)/1.6,0.,1.)),max(p.y-.1,-1.5-p.y));
 return smin(d,canal,.1);
}`

const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t
const step=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)}
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25}
function root(x,y,z,side){
 const s=clamp((.1-y)/1.8,0,1),r=mix(.41,.085,clamp((.15-y)/1.85,0,1)**.85)
 const d=Math.hypot(x-side*(.42+.1*Math.sin(s*2.5)),z*.7)-r,e=Math.max(y-.1,-1.6-y)
 return Math.hypot(Math.max(d+.08,0),Math.max(e+.08,0))+Math.min(Math.max(d,e)+.08,0)-.08
}
export function tooth(x,y,z){
 const t=step(-.2,.55,y),w=.79+.21*t-.07*step(.55,1,y)
 const a=Math.abs(x/w)-.55,b=Math.abs(y-.42)-.16,c=Math.abs(z/w)-.43
 const r=x*x+z*z,u=Math.abs(x)-.47,v=Math.abs(z)-.39
 const relief=step(.4,.88,y)*(.15*Math.exp(-r*2.6)+(.075*Math.exp(-x*x*80)+.06*Math.exp(-z*z*80))*Math.exp(-r*.7)-.1*Math.exp(-(u*u+v*v)*9))
 const d=Math.hypot(Math.max(a,0),Math.max(b,0),Math.max(c,0))+Math.min(Math.max(a,b,c),0)-.37+relief+.045*Math.exp(-x*x*55)*step(-.1,.5,y)
 return smin(d,smin(root(x,y,z,1),root(x,y,z,-1),.16),.24)
}
