import {tooth} from './field.js'

// 거리 함수의 0인 면을 격자에서 찾아 삼각형으로 잇는다(surface nets).
export function toothMesh(){
 const [nx,ny,nz]=[46,68,40],lo=[-1.12,-1.78,-1],cell=[2.24/(nx-1),2.98/(ny-1),2/(nz-1)]
 const at=(i,j,k)=>i+nx*(j+ny*k),grid=new Float32Array(nx*ny*nz)
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)grid[at(i,j,k)]=tooth(lo[0]+i*cell[0],lo[1]+j*cell[1],lo[2]+k*cell[2])
 const ids=new Int32Array(grid.length).fill(-1),points=[],index=[]
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
  let n=0,x=0,y=0,z=0
  for(let c=0;c<8;c++)for(let axis=0;axis<3;axis++){
   if(c>>axis&1)continue
   const a=grid[at(i+(c&1),j+(c>>1&1),k+(c>>2&1))],d=c|1<<axis,b=grid[at(i+(d&1),j+(d>>1&1),k+(d>>2&1))]
   if(a<0===b<0)continue
   const t=a/(a-b)
   x+=(c&1)+(axis===0?t:0);y+=(c>>1&1)+(axis===1?t:0);z+=(c>>2&1)+(axis===2?t:0);n++
  }
  if(n){ids[at(i,j,k)]=points.length/3;points.push(lo[0]+(i+x/n)*cell[0],lo[1]+(j+y/n)*cell[1],lo[2]+(k+z/n)*cell[2])}
 }
 const quad=(a,b,c,d,flip)=>index.push(...(flip?[a,c,b,a,d,c]:[a,b,c,a,c,d]))
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
  const s=grid[at(i,j,k)]<0
  if(s!==grid[at(i+1,j,k)]<0)quad(ids[at(i,j-1,k-1)],ids[at(i,j,k-1)],ids[at(i,j,k)],ids[at(i,j-1,k)],!s)
  if(s!==grid[at(i,j+1,k)]<0)quad(ids[at(i-1,j,k-1)],ids[at(i-1,j,k)],ids[at(i,j,k)],ids[at(i,j,k-1)],!s)
  if(s!==grid[at(i,j,k+1)]<0)quad(ids[at(i-1,j-1,k)],ids[at(i,j-1,k)],ids[at(i,j,k)],ids[at(i-1,j,k)],!s)
 }
 const normals=new Float32Array(points.length),e=.004
 for(let n=0;n<points.length;n+=3){
  for(let turn=0;turn<2;turn++){
   const [x,y,z]=points.slice(n,n+3),g=[tooth(x+e,y,z)-tooth(x-e,y,z),tooth(x,y+e,z)-tooth(x,y-e,z),tooth(x,y,z+e)-tooth(x,y,z-e)]
   const l=Math.hypot(...g)||1,d=tooth(x,y,z)/Math.max(l/(2*e),.5)
   for(let c=0;c<3;c++){normals[n+c]=g[c]/l;if(!turn)points[n+c]-=normals[n+c]*d}
  }
 }
 return {points:new Float32Array(points),normals,index:new Uint16Array(index)}
}

// 임플란트: 나사산이 감긴 기둥
export function screwMesh(){
 const around=56,along=190,points=[],index=[]
 const radius=(v,a)=>{
  const y=-1.55+v*1.92
  if(y>-.02)return y>.02?.2-(y-.02)*.22:.27
  const body=.13+.13*Math.min(1,(y+1.55)/.75),turn=(y*7.5-a/(Math.PI*2)),saw=Math.abs((turn%1+1)%1-.5)*2
  return body+.075*saw**1.6*Math.min(1,(y+1.55)*5)*Math.min(1,(-.02-y)*9)
 }
 for(let j=0;j<=along;j++)for(let i=0;i<=around;i++){
  const v=j/along,a=i/around*Math.PI*2,r=j===0||j===along?0:radius(v,a)
  points.push(Math.cos(a)*r,-1.55+v*1.92,Math.sin(a)*r)
 }
 const w=around+1
 for(let j=0;j<along;j++)for(let i=0;i<around;i++){const a=j*w+i;index.push(a,a+w,a+1,a+1,a+w,a+w+1)}
 const normals=new Float32Array(points.length)
 for(let n=0;n<index.length;n+=3){
  const [a,b,c]=[index[n]*3,index[n+1]*3,index[n+2]*3],u=[0,1,2].map(i=>points[b+i]-points[a+i]),v=[0,1,2].map(i=>points[c+i]-points[a+i])
  const f=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
  for(const p of [a,b,c])for(let i=0;i<3;i++)normals[p+i]+=f[i]
 }
 // 이음매에서 결이 끊기지 않게 양 끝의 방향을 맞춘다.
 for(let j=0;j<=along;j++)for(let i=0;i<3;i++){const a=(j*w)*3+i,b=(j*w+around)*3+i,s=normals[a]+normals[b];normals[a]=normals[b]=s}
 return {points:new Float32Array(points),normals,index:new Uint16Array(index)}
}
