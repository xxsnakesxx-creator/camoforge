'use strict';
// Parametric meshes, orthographic camera and a depth buffer for Canvas 2D.
function flintViewer(canvas){
 const ctx=canvas.getContext('2d',{alpha:true}),pi=Math.PI,{cos,sin}=Math;
 const sub=(a,b)=>a.map((v,i)=>v-b[i]);
 const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
 const unit=a=>{const n=Math.hypot(...a)||1;return a.map(x=>x/n)};
 const mesh=[],faces=[];
 let yaw=.29,adult,frame=0;
 function surface(f,c,m=18,n=12){
   const rgb=[c>>16,(c>>8)&255,c&255];
   for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
     const u=i/m,v=j/n,k=mesh.length,e=.0001;
     const a=sub(f(u+e,v),f(u-e,v)),b=sub(f(u,v+e),f(u,v-e));
     mesh.push([...f(u,v),...unit(cross(a,b)),...rgb]);
     if(i&&j)faces.push(k,k-1,k-m-2,k,k-m-2,k-m-1);
   }
 }
 function ball(x,y,z,w,h,d,c,tilt=0,m=18){
   surface((u,v)=>{
     const t=u*2*pi,p=(v-.5)*pi*.9999,X=w*cos(p)*sin(t),Y=h*sin(p);
     return [x+X*cos(tilt)-Y*sin(tilt),y+X*sin(tilt)+Y*cos(tilt),z+d*cos(p)*cos(t)]
   },c,m,Math.ceil(m*.66));
 }
 // Tapered swept tubes around a quadratic spine.
 function horn(a,b,c,r,end,color,thin=1){
   const ref=Math.abs(unit(sub(c,a))[0])>.85?[0,1,0]:[1,0,0];
   surface((u,t)=>{
     const p=a.map((x,i)=>x*(1-t)**2+2*t*(1-t)*b[i]+t*t*c[i]);
     const axis=unit(a.map((x,i)=>(b[i]-x)*(1-t)+(c[i]-b[i])*t));
     const side=unit(cross(axis,ref)),up=cross(side,axis);
     const rad=r+(end-r)*t;
     return p.map((x,i)=>x+rad*(cos(u*2*pi)*up[i]+sin(u*2*pi)*side[i]*thin));
   },color,12,10);
 }
 function build(armored){
   mesh.length=faces.length=0;adult=armored;
   const [orange,amber,red,gold,blue,wing,gem]=[
    [0xff701d,0xff9525,0xb72819,0xffbd3d,0x215abc,0xd83620,0xffdc77],
    [0xf74c14,0xff9726,0xc5291a,0xffcb53,0x922416,0xf5501c,0xffdd41],
    [0xe74623,0xff9525,0xb72819,0xffbd3d,0x215abc,0x963448,0x32d4fa],
    [0x553397,0x9762da,0x253687,0x8bebff,0x182862,0x632ab0,0x61ffed],
    [0xffa629,0xffcb66,0xe66b19,0xffde63,0x23447b,0xffedb5,0x41eeff]
   ][adult];
   const cream=0xffdf96,ivory=0xfff3cf,ink=0x291629;
   // Curling tail and its flame
   horn([0,1,-.28],[-.27,-.1,-1.85],[-1.28,.67,-1.46],.45,.1,orange);
   ball(-1.28,.79,-1.46,.21,.28,.19,0xff6820);
   horn([-1.28,.82,-1.46],[-1.54,1.12,-1.48],[-1.2,1.45,-1.49],.2,.001,amber);
   ball(-1.28,.83,-1.32,.115,.2,.08,0xffed51);
   ball(0,1.22,0,.72,.92,.63,orange,0,26);
   ball(0,1.18,.27,.604,.82,.468,adult>=2?blue:cream,0,26);
   for(let i=0;i<4;i++)ball(0,.71+i*.27,.56,.42+(i===1?.06:0),.21,.23,adult>=2?blue:cream);
   for(const side of [-1,1]){
     const p=(x,y,z)=>[x*side,y,z];
     if(adult>=1){
       horn(p(.83,2.52,.04),p(1.13,2.59,-.02),p(1.31,2.75,-.22),.15,.001,gold);
       ball(...p(.74,1.21,.43),.27,.116,.265,gold);
     }
     if(adult>=3){
       for(let j=0;j<3;j++){
         horn(p(.57+j*.14,1.72,.24),p(.69+j*.17,1.89,.2),p(.77+j*.2,2.17-j*.12,.07),.12,.001,gem,.7);
         horn(p(.7+j*.07,3.18-j*.17,-.37),p(1.04+j*.08,3.71-j*.23,-.52),p(1.21+j*.12,3.98-j*.24,-.62),.153,.001,gold);
       }
     }
     if(adult===4){
       for(let j=0;j<4;j++)horn(p(1.37,2.3-j*.17,-.67),p(1.78,2.59-j*.27,-.7),p(2.06,2.96-j*.31,-.85),.117,.005,ivory);
       ball(...p(.54,.42,.35),.444,.138,.44,blue);
     }
     // Scalloped wing panels
     const root=p(.4,1.46,-.3),tip=p(1.38,2.52,-.72);
     const ends=[p(.72,.99,-.67),p(1.19,1.16,-.87),p(1.62,1.49,-.86),p(1.83,2.05,-.65)];
     for(let j=0;j<3;j++){
       surface((u,v)=>tip.map((x,i)=>x*(1-v)+v*((1-u)*ends[j][i]+u*ends[j+1][i]+sin(pi*u)*(i===1?.17:i===2?.07:0))),j%2?wing:orange,9,6);
     }
     horn(root,p(.9,2.45,-.66),tip,.13,.075,orange);
     for(const q of ends)horn(tip,tip.map((x,i)=>(x+q[i])/2+(i===1?.14:0)),q,.061,.012,amber);
     horn(tip,p(1.38,2.63,-.69),p(1.49,2.74,-.69),.078,.001,ivory);
     ball(...p(.53,.61,.03),.4,.51,.44,orange);
     ball(...p(.54,.27,.35),.425,.258,.53,orange);
     for(let i=-1;i<=1;i++)ball(...p(.54+i*.19,.178,.794-Math.abs(i)*.055),.104,.115,.17,ivory,0,12);
     ball(...p(.67,1.34,.27),.25,.457,.26,orange,side*.28);
     ball(...p(.755,1.04,.5),.246,.231,.246,amber);
     for(let i=-1;i<=1;i++)ball(...p(.754+i*.125,.973,.681),.062,.085,.092,ivory,0,10);
     if(adult>=2){
       ball(...p(.7,1.59,.23),.37,.28,.4,gold);
       ball(...p(.7,1.64,.225),.35,.27,.39,blue);
       ball(...p(.75,1.68,.584),.096,.098,.065,gold);
     }
   }
   if(adult>=2){ball(0,1.48,.78,.275,.295,.12,gold);ball(0,1.48,.872,.155,.2,.07,gem)}
   if(adult===4){
     for(let j=-2;j<=2;j++){
       const x=j*.224;
       horn([x,3.43,.57],[x*1.1,3.78,.52],[x*1.38,4.21-Math.abs(j)*.18,.44],.14,.005,gold);
       ball(x,3.52,.655,.107,.116,.065,j%2?red:gem);
     }
   }
   // Head, cheeks, muzzle and brows
   ball(0,2.72,.085,1.005,.939,.885,orange,0,36);
   for(const s of [-1,1]){
     horn([s*.58,3.33,-.12],[s*.94,3.73,-.28],[s*.78,4.14,-.6],.238,.002,gold);
     horn([s*.8,2.99,-.12],[s*1.25,3.19,-.29],[s*1.39,3.32,-.6],.233,.001,orange,.54);
     horn([s*.8,2.93,0],[s*1.12,3.06,-.16],[s*1.32,3.26,-.46],.144,.001,red,.49);
     ball(s*.57,2.43,.528,.378,.285,.321,orange);
     ball(s*.45,2.868,.805,.318,.413,.18,ink,-s*.13);
     ball(s*.45,2.85,.827,.306,.381,.185,ivory,-s*.13);
     ball(s*.406,2.836,.939,.219,.31,.123,0x117bab);
     ball(s*.404,2.865,1.001,.17,.245,.096,0x121834);
     ball(s*.404-.054,2.977,1.08,.079,.095,.037,0xffffff);
     ball(s*.404+.04,2.727,1.073,.035,.038,.021,0xb7faff);
     ball(s*.5,3.276,.712,.298,.087,.113,adult?gold:amber,s*.28);
   }
   ball(0,2.179,.783,.586,.26,.45,cream,0,28);
   ball(0,2.286,.882,.596,.15,.447,0x581d28,0,28);
   ball(0,2.249,1.224,.248,.073,.12,0xff8182);
   for(const s of [-1,1])horn([s*.414,2.405,1.218],[s*.415,2.23,1.22],[s*.366,2.19,1.21],.077,.002,ivory);
   ball(0,2.481,.996,.639,.282,.441,amber,0,32);
   for(const s of [-1,1])ball(s*.243,2.568,1.383,.073,.049,.03,0x6a2a19,s*.45);
   for(let i=0;i<4;i++)horn([0,3.5-i*.1,.38-i*.33],[0,3.8-i*.11,.23-i*.35],[0,3.87-i*.13,-.09-i*.35],.167,.001,adult?gold:red);
   if(adult)ball(0,3.365,.734,.11,.18,.072,gem);
 }
 function draw(){
   frame=0;
   const size=Math.min(750,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2.3)));
   if(!size)return;
   if(canvas.width!==size)canvas.width=canvas.height=size;
   const img=ctx.createImageData(size,size),data=new Uint32Array(img.data.buffer);
   const depth=new Float32Array(size*size).fill(-10);
   const C=cos(yaw),S=sin(yaw),A=cos(.105),B=sin(.105),scale=size/4.64;
   const points=mesh.map(([x,y,z,nx,ny,nz,r,g,b])=>{
     const h=C*z-S*x,N=C*nz-S*nx,X=C*nx+S*nz,Y=A*ny-B*N,Z=A*N+B*ny;
     const l=Math.max(0,-.48*X+.71*Y+.51*Z);
     const shine=85*Math.pow(Math.max(0,-.25*X+.38*Y+.89*Z),28);
     const rim=65*Math.pow(1-Math.abs(Z),3);
     const f=.64+.49*l+.08*Y;
     return [size/2+scale*(C*x+S*z),size/2-scale*(A*(y-2.02)-B*h),A*h+B*y,
       Math.min(255,r*f+shine+rim*.45),Math.min(255,g*f+shine+rim*.8),Math.min(255,b*f+shine+rim+10)];
   });
   for(let i=0;i<faces.length;i+=3){
     const a=points[faces[i]],b=points[faces[i+1]],c=points[faces[i+2]];
     const dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1],det=dx*ey-dy*ex;
     if(Math.abs(det)<.001)continue;
     const x0=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0]))),x1=Math.min(size-1,Math.max(a[0],b[0],c[0]));
     const y0=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1]))),y1=Math.min(size-1,Math.max(a[1],b[1],c[1]));
     for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
       const u=((x-a[0])*ey-(y-a[1])*ex)/det,v=((y-a[1])*dx-(x-a[0])*dy)/det,w=1-u-v;
       if(u<-.00001||v<-.00001||w<-.00001)continue;
       const k=y*size+x,d=w*a[2]+u*b[2]+v*c[2];
       if(d<=depth[k])continue;
       depth[k]=d;
       const r=w*a[3]+u*b[3]+v*c[3],g=w*a[4]+u*b[4]+v*c[4],bl=w*a[5]+u*b[5]+v*c[5];
       data[k]=0xff000000|(bl<<16)|(g<<8)|r;
     }
   }
   ctx.putImageData(img,0,0);
 }
 function turn(delta){yaw+=delta;if(!frame)frame=requestAnimationFrame(draw)}
 let last;
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);last=e.clientX};
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){turn((e.clientX-last)*5/canvas.clientWidth);last=e.clientX}};
 canvas.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft')turn(e.key==='ArrowRight'?.35:-.35)};
 window.addEventListener('resize',()=>{if(canvas.clientWidth)turn(0)});
 return {turn,show(up){if(up!==adult)build(up);turn(0)}};
}
