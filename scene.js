// Build the garment texture once. The older COSM photos have a dark studio backdrop.
const garments = [];
async function loadGarment([src,name],i){
 const img = new Image();
 img.src=photos[i];
 await img.decode();
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 let w=canvas.width=img.width,h=canvas.height=img.height;
 ctx.drawImage(img,0,0);
 const masks=[
 'M295 37 Q350 60 425 37 C510 65 537 83 566 133 Q679 308 602 408 L585 446 L532 430 L540 381 L516 440 Q341 398 185 436 L165 380 L168 425 L111 437 L96 401 Q14 299 158 121 Q190 75 295 37',
 'M295 30 Q349 42 404 31 C484 63 506 79 536 121 C627 236 607 301 560 450 L505 445 Q348 395 190 445 L145 454 Q136 416 126 404 C87 273 91 234 172 112 Q196 75 295 30',
 'M289 39 Q350 61 414 39 C508 71 536 99 564 140 Q673 310 610 398 L587 444 L530 429 L538 384 L512 441 Q345 399 190 436 L166 377 L169 425 L111 438 L95 401 Q13 300 157 123 Q189 79 289 39',
 'M306 30 Q352 45 397 30 Q472 64 490 92 L587 214 L507 278 L500 270 Q516 359 515 451 Q350 439 187 451 Q186 362 200 269 L195 275 L113 211 Q205 97 222 84 Q244 59 306 30',
 'M299 31 Q355 48 408 31 Q484 56 506 88 Q570 146 611 249 Q652 347 610 412 L596 453 L540 441 L546 399 Q520 351 555 324 L528 309 Q538 380 506 448 Q355 414 193 446 Q161 359 173 314 L151 330 Q178 352 150 400 L154 439 L98 449 L86 404 Q43 308 111 200 Q173 87 231 65Z',
 'M300 31 Q350 45 402 31 Q490 62 522 108 Q624 238 593 335 Q586 382 554 453 L499 443 Q352 390 202 445 L147 453 Q67 277 127 188 Q176 98 218 72 Q259 47 300 31',
 'M290 21 Q353 16 417 21 L449 171 L474 412 L468 454 L446 442 L425 344 L399 442 L385 460 L369 441 L351 153 L323 457 L287 460 L275 354 L257 447 L227 453 L225 413 L256 176Z',
 'M290 23 Q350 19 416 23 L439 149 L465 405 L465 451 L451 441 L426 345 L401 456 L394 463 L377 456 Q364 430 364 335 L351 145 L336 312 Q335 431 321 457 L302 464 L296 459 L277 342 L244 449 L233 452 L237 376 L264 147Z'
 ];
 if(i>=8&&i<16){
   ctx.globalCompositeOperation='destination-in';
   ctx.fill(new Path2D(masks[i-8]));
 }
 const [x,y,right,bottom]=i<8||i>15?[0,0,w,h]:i>=14?[212,16,488,467]:[47,30,652,460];
 const cloth=document.createElement('canvas');
 cloth.width=right-x;cloth.height=bottom-y;
 cloth.getContext('2d').drawImage(canvas,-x,-y);
 const ratio=cloth.width/cloth.height;
 const art=document.createElement('canvas');art.width=768;art.height=896;
 const c=art.getContext('2d');
 // Centre the artwork independently of its aspect ratio.
 const width=Math.min(752,ratio*830),height=width/ratio;
 c.drawImage(cloth,(768-width)/2,(896-height)/2,width,height);
 garments[i]={art,thumb:cloth.toDataURL(),name};
}
const ready=products.map(loadGarment);
const vertex=`
attribute vec2 uv;
uniform vec2 viewport,origin;
uniform float yaw,span,lean,forward;
varying mediump vec2 tex;
varying mediump float light;
void main(){
  tex=uv;
  float u=uv.x-.5;
  float v=uv.y;
  float fabric=smoothstep(.13,.32,v);
  float z=(.039+.055*fabric)*cos(3.14159*u);
  z+=fabric*(.012*sin(39.*u+v*2.)+.007*sin(61.*u-v*3.));
  z*=smoothstep(.06,.19,v);
  float x=cos(yaw)*u+sin(yaw)*(z-.06*fabric);
  float depth=-sin(yaw)*u+cos(yaw)*z;
  float y=(v-.035)*1.16667;
  float k=1.-depth*.18;
  float swing=lean*y*y;
  vec2 position=origin+span*vec2(x+swing,y+fabric*.01*sin(u*8.)*lean)/k;
  gl_Position=vec4(position/viewport*vec2(2.,-2.)+vec2(-1.,1.),-.28*depth-forward,1.);
  light=1.-.20*abs(sin(yaw))+.12*sin(yaw)*u+.055*fabric*sin(39.*u+2.*v)*sin(yaw);
}`;
const fragment=`
precision mediump float;
varying mediump vec2 tex;
varying mediump float light;
uniform sampler2D image;
uniform float opacity;
void main(){
 vec4 col=texture2D(image,tex);
 if(col.a<.08)discard;
 gl_FragColor=vec4(col.rgb*light,col.a*opacity);
}`;
function renderer(canvas){
 let gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true});
 let draw,clear;
 if(gl){
  const program=gl.createProgram();
  function shader(type,code){
   const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
   gl.attachShader(program,s);
  }
  shader(gl.VERTEX_SHADER,vertex);shader(gl.FRAGMENT_SHADER,fragment);
  gl.linkProgram(program);gl.useProgram(program);
  const vertices=[],indices=[],nx=72,ny=36;
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    vertices.push(i/nx,j/ny);
    const a=j*(nx+1)+i,b=a+nx+1;
    if(i<nx&&j<ny)indices.push(a,a+1,b,b,a+1,b+1);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
  const uv=gl.getAttribLocation(program,'uv');
  gl.enableVertexAttribArray(uv);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,0,0);
  const loc=Object.fromEntries(['viewport','origin','span','lean','forward','yaw','opacity'].map(n=>[n,gl.getUniformLocation(program,n)]));
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  const textures=new Map();
  clear=(w,h)=>{
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(loc.viewport,w,h);
  };
  draw=(p)=>{
   if(!textures.has(p.id)){
    const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,garments[p.id].art);
    for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    textures.set(p.id,t);
    if(textures.size>10){const k=textures.keys().next().value;gl.deleteTexture(textures.get(k));textures.delete(k)}
   }else gl.bindTexture(gl.TEXTURE_2D,textures.get(p.id));
   gl.uniform2f(loc.origin,p.x,p.y);
   for(const n of ['span','yaw','lean','forward','opacity'])gl.uniform1f(loc[n],p[n]);
   gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
  };
 }else{
   // Software perspective projection for browsers without WebGL.
   const ctx=canvas.getContext('2d');
   clear=(w,h)=>{ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);ctx.clearRect(0,0,w,h)};
   draw=p=>{
     ctx.save();
     ctx.globalAlpha=p.opacity;
     ctx.translate(p.x,p.y);ctx.rotate(-p.lean);
     const art=garments[p.id].art,a=p.yaw;
     const height=p.span*896/768;
     if(Math.abs(a)<.01)ctx.drawImage(art,-p.span/2,-height*.035,p.span,height);
     else {
       const sn=Math.sin(a),cs=Math.cos(a);
       function project(u){
         const z=.076*(Math.cos(3.14159*u)-1)+.008*Math.sin(37*u);
         const k=1/(1+.24*(sn*u-cs*z));
         return [(cs*u+sn*z)*k*p.span,height*k];
       }
       const steps=64;
       let l=project(-.5);
       for(let j=0;j<steps;j++){
         const r=project((j+1)/steps-.5);
         ctx.drawImage(art,j*12,0,12,896,l[0],-l[1]*.035,Math.max(0,r[0]-l[0])+.75,l[1]);
         l=r;
       }
     }
     ctx.restore();
   }
 }
 return poses=>{
   const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(2,devicePixelRatio);
   if(!w||!h)return;
   if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
   }
   clear(w,h);
   for(const pose of poses.sort((a,b)=>a.forward-b.forward))if(garments[pose.id])draw(pose);
 };
}
