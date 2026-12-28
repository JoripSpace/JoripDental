// 치과 메인 화면: 치아를 돌려 보고, 단계를 고르면 반으로 열어 충치와 치료를 보여 준다. 설명 글은 app.js가 바꾼다.
import {toothMesh,screwMesh} from './mesh.js'
import {SOLID_V,SOLID_F,FLAT_V,FLAT_F,FOAM_V,FOAM_F} from './shaders.js'

const MAX_PIXELS=3.3e6,FOAM=40,REST=16 // REST: 손대지 않으면 멈추는 시간(초)
const ROT=[0,.2,.36,.62,.86]
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}

function program(gl,vertex,fragment){
 const p=gl.createProgram()
 for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);gl.attachShader(p,s)}
 gl.linkProgram(p)
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)||gl.getAttachedShaders(p).map(s=>gl.getShaderInfoLog(s)).join())
 const u={}
 for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const {name}=gl.getActiveUniform(p,i);u[name]=gl.getUniformLocation(p,name)}
 return {p,u}
}
function shape(gl,{points,normals,index}){
 const vao=gl.createVertexArray();gl.bindVertexArray(vao)
 ;[points,normals].forEach((data,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,0,0)})
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,index,gl.STATIC_DRAW)
 return {vao,count:index.length}
}
function list(gl,data,size){
 const vao=gl.createVertexArray();gl.bindVertexArray(vao)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW)
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,size,gl.FLOAT,false,0,0)
 return vao
}

function start(){
 const hero=document.querySelector('#hero'),model=document.querySelector('#model'),canvas=document.querySelector('#scene')
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'high-performance'})
 if(!gl)throw Error('WebGL2를 쓸 수 없습니다')
 const solid=program(gl,SOLID_V,SOLID_F),flat=program(gl,FLAT_V,FLAT_F),foam=program(gl,FOAM_V,FOAM_F)
 const tooth=shape(gl,toothMesh()),screw=shape(gl,screwMesh())
 const quad=list(gl,[-1,-1,1,-1,-1,1,1,1],2),seeds=list(gl,Array.from({length:FOAM*4},Math.random),4)
 gl.enable(gl.DEPTH_TEST);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)

 let size={w:1,h:1},detail=1,ratio=1,visible=true,running=false,last=0,clock=0,touched=0,frames=[]
 let stage=0,fixed=false,since=0,yaw=-.6,spin=.35,pitch=.16,pull={yaw:0,pitch:0},drag=null
 const now={cut:1.2,rot:0,crack:0,fill:0,kind:1,shell:0,gone:0,screw:0,pop:0,show:1,side:0}

 function measure(){
  size={w:canvas.clientWidth||1,h:canvas.clientHeight||1}
  ratio=Math.min(devicePixelRatio,2,Math.sqrt(MAX_PIXELS/(size.w*size.h)))*detail
  canvas.width=Math.round(size.w*ratio);canvas.height=Math.round(size.h*ratio)
  wake()
 }
 function wake(){touched=clock;if(!running&&visible){running=true;last=performance.now();requestAnimationFrame(frame)}}

 function advance(step){
  const ease=ms=>1-Math.exp(-step*1000/ms),t=clock-since,to=(key,value,ms)=>{now[key]+=(value-now[key])*ease(ms)}
  // 치료는 순서대로: 채우기, 씌우기, 닫기. 임플란트는 이가 사라진 뒤 나사가 올라온다.
  const deep=stage===3&&fixed,swap=stage===4&&fixed
  to('cut',stage===0||deep&&t>2.1||swap?1.2:0,stage===0?380:300)
  if(!fixed||stage!==4)to('rot',ROT[stage],420)
  to('crack',stage===4?1:0,380)
  if(stage)now.kind=stage
  now.fill=fixed&&stage<4?clamp(now.fill+step/(stage===3?1.5:1),0,1):Math.max(0,now.fill-step*3)
  now.gone=swap?clamp(now.gone+step/1,0,1):Math.max(0,now.gone-step*2)
  now.screw=swap&&t>.7?clamp(now.screw+step/1.5,0,1):Math.max(0,now.screw-step*2.4)
  now.shell=deep&&t>1.3||swap&&t>2?clamp(now.shell+step/.9,0,1):Math.max(0,now.shell-step*2.6)
  const done=fixed&&(stage<3?now.fill:now.shell)===1
  to('pop',done&&t<4?1:0,done?160:900)
  to('side',innerWidth>900?1:0,1)
  to('show',clock-touched>REST-3?0:1,700)
  if(!drag){
   const whole=stage===0||now.cut>.9
   if(whole){spin+=((clock-touched>REST-3?0:.35)-spin)*ease(900);yaw+=spin*step}
   else{
    const home=Math.round((yaw+.34)/(Math.PI*2))*Math.PI*2-.34
    yaw+=(home+Math.sin(clock*.7)*.12-yaw)*ease(330);spin=0
   }
   pull.pitch*=1-ease(900)
  }
  pitch+=(((stage&&now.cut<.9)?.2:.27)+pull.pitch-pitch)*ease(140)
 }

 function draw(){
  const aspect=size.w/size.h,wide=now.side>.5,near=.1,far=40,fov=.5
  const f=1/Math.tan(fov/2),fit=wide?1:clamp(.82/aspect,1,1.6),dist=(wide?9.6:8.6)*fit
  const lift=-.32,view=new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)/(near-far),-1,0,-f*lift,(-dist*(far+near)+2*far*near)/(near-far)*1,dist])
  const [cy,sy,cx,sx]=[Math.cos(yaw),Math.sin(yaw),Math.cos(pitch),Math.sin(pitch)],bob=Math.sin(clock*1.1)*.035
  const m=new Float32Array([cy,sx*sy,-cx*sy,0,0,cx,sx,0,sy,-sx*cy,cx*cy,0,0,bob,0,1])
  const eye=[0,lift,dist],e=[eye[0],eye[1]-bob,eye[2]],inside=[0,1,2].map(i=>m[i*4]*e[0]+m[i*4+1]*e[1]+m[i*4+2]*e[2])
  const shift=wide?[.36,.05]:[0,0]
  gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.enable(gl.BLEND);gl.depthMask(false)
  gl.useProgram(flat.p);gl.bindVertexArray(quad)
  const ground=f*(-1.98-lift)/dist
  gl.uniform4f(flat.u.uBox,shift[0],shift[1]+ground,f/aspect*1.15/dist,f*.17/dist);gl.uniform1f(flat.u.uDark,.42-bob)
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
  gl.disable(gl.BLEND);gl.depthMask(true)
  gl.useProgram(solid.p)
  const u=solid.u
  gl.uniformMatrix4fv(u.uView,false,view);gl.uniformMatrix4fv(u.uModel,false,m);gl.uniform2fv(u.uShift,shift)
  gl.uniform3fv(u.uEye,eye);gl.uniform3fv(u.uEyeIn,inside);gl.uniform1f(u.uTime,clock)
  gl.uniform1f(u.uCut,now.cut);gl.uniform1f(u.uRot,now.rot);gl.uniform1f(u.uBreak,now.crack);gl.uniform1f(u.uFill,now.fill);gl.uniform1i(u.uKind,now.kind)
  const put=(part,mesh,x,y,z,scale)=>{gl.uniform1i(u.uPart,part);gl.uniform4f(u.uPlace,x,y,z,scale);gl.bindVertexArray(mesh.vao);gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_SHORT,0)}
  if(now.cut>1.15&&now.crack<.02)gl.enable(gl.CULL_FACE)
  if(now.gone<1){gl.uniform1f(u.uGone,now.gone);put(0,tooth,0,now.gone*.35,0,1)}
  gl.disable(gl.CULL_FACE)
  if(now.screw>0){
   const k=smooth(now.screw),turn=(1-k)*-9,c=Math.cos(turn),s=Math.sin(turn),spun=new Float32Array(m)
   for(let i=0;i<3;i++){spun[i]=m[i]*c-m[8+i]*s;spun[8+i]=m[i]*s+m[8+i]*c}
   gl.uniformMatrix4fv(u.uModel,false,spun);put(2,screw,0,(1-k)*-2.6,0,1);gl.uniformMatrix4fv(u.uModel,false,m)
  }
  if(now.shell>0){const t=now.shell,k=1-(1-t)**3+Math.sin(t*Math.PI)*-.03;put(1,tooth,0,(1-k)*1.5+.01,0,1.045*smooth(t*3.5))}
  if(now.show>.01){
   gl.enable(gl.BLEND);gl.depthMask(false)
   gl.useProgram(foam.p);gl.bindVertexArray(seeds)
   gl.uniformMatrix4fv(foam.u.uView,false,view);gl.uniform2fv(foam.u.uShift,shift);gl.uniform1f(foam.u.uTime,clock)
   gl.uniform1f(foam.u.uSize,canvas.height*f/2);gl.uniform1f(foam.u.uShow,now.show);gl.uniform1f(foam.u.uPop,now.pop)
   gl.drawArrays(gl.POINTS,0,FOAM);gl.depthMask(true)
  }
 }

 function frame(time){
  if(!visible){running=false;return}
  const step=clamp((time-last)/1000,.001,.05);last=time;clock+=step
  tune(step);advance(step);draw()
  if(clock-touched>REST&&!drag){running=false;return}
  requestAnimationFrame(frame)
 }
 // 느린 기기에서는 해상도를 낮춘다.
 function tune(step){
  if(!frames)return
  frames.push(step)
  if(frames.length<60)return
  const usual=frames.slice(15).sort((a,b)=>a-b)[(frames.length-15)>>1]
  if(usual<.024||detail<.6){frames=null;return}
  detail*=.72;frames=[];measure()
 }

 model.addEventListener('pointerdown',event=>{
  if(event.button||!event.isPrimary)return
  drag={x:event.clientX,y:event.clientY,at:event.timeStamp};spin=0
  model.setPointerCapture(event.pointerId);model.classList.add('held');wake()
 })
 model.addEventListener('pointermove',event=>{
  if(!drag){if(event.pointerType==='mouse')wake();return}
  const dx=event.clientX-drag.x,dy=event.clientY-drag.y,ms=Math.max(1,event.timeStamp-drag.at)
  yaw+=dx*.009;spin=mix(spin,clamp(dx*9/ms,-9,9),.4);pull.pitch=clamp(pull.pitch+dy*.006,-.8,.75)
  drag={x:event.clientX,y:event.clientY,at:event.timeStamp};wake()
 })
 const release=()=>{drag=null;model.classList.remove('held')}
 model.addEventListener('pointerup',release);model.addEventListener('pointercancel',release)
 addEventListener('tooth',({detail:next})=>{stage=next.stage;fixed=next.fixed;since=clock;wake()})
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();visible=false;hero.classList.remove('live','ready')})
 new ResizeObserver(measure).observe(canvas)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)wake()}).observe(canvas)
 measure()
 hero.classList.add('ready')
}

const hero=document.querySelector('#hero')
if(hero.classList.contains('live'))try{start()}catch(error){console.error(error);hero.classList.remove('live','ready')}
