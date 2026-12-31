'use strict';
// Real 3D assets from the supplied FBX files, baked to models/*.bin by the converter.
// Palm trees use the palm texture atlas with alpha cut-out; the water uses the ocean-wave mesh and texture.
const NAT={};
const natProg=prog(`layout(location=0)in vec3 a;layout(location=1)in vec3 nn;layout(location=2)in vec2 tu;uniform mat4 VP;uniform vec3 P,S;uniform mat3 M;out vec3 p,n;out vec2 uv;
void main(){uv=tu;p=P+M*(a*S);n=M*(nn/S);gl_Position=VP*vec4(p,1);}`,
lit+`in vec3 p,n;in vec2 uv;out vec4 o;uniform sampler2D tx;uniform vec3 col;uniform float cut;
void main(){vec4 t=texture(tx,uv);if(cut>.5&&t.a<.5)discard;o=vec4(shade(t.rgb*col,normalize(n),p,.55,.02),1.);}`);
function natLoad(name,bin,img,cut,unit){
 fetch(bin).then(r=>r.arrayBuffer()).then(buf=>{
  const h=new Uint32Array(buf,0,3),vc=h[0],ic=h[1],u16=h[2]===1,o=16;
  const pos=new Float32Array(buf,o,vc*3),nor=new Float32Array(buf,o+vc*12,vc*3),uv=new Float32Array(buf,o+vc*24,vc*2),io=o+vc*32;
  const idx=u16?new Uint16Array(buf,io,ic):new Uint32Array(buf,io,ic);
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  const bind=(data,loc,size)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,0,0)};
  bind(pos,0,3);bind(nor,1,3);bind(uv,2,2);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);gl.bindVertexArray(null);
  const m=NAT[name]={vao,n:ic,type:u16?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,cut,unit,tex:null};
  const im=new Image();im.onload=()=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
   gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
   gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);m.tex=t};
  im.src=img;
 }).catch(e=>console.error('nature asset',name,e));
}
natLoad('palm','models/palm.bin','models/palm.png',1,4);
natLoad('water','models/water.bin','models/water.jpg',0,5);
// lu = [VP, eye] for the current draw pass (set by the park scene)
function natDraw(q,lu){const m=NAT[q.nat];if(!m||!m.tex||!lu)return;
 natProg.use({VP:lu[0],eye:lu[1],M:q.M||identity3,P:q.p,S:q.S,col:q.col,cut:m.cut});
 gl.uniform1i(natProg.loc('tx'),m.unit);gl.activeTexture(gl.TEXTURE0+m.unit);gl.bindTexture(gl.TEXTURE_2D,m.tex);
 const cull=gl.isEnabled(gl.CULL_FACE);gl.disable(gl.CULL_FACE);
 gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,m.type,0);gl.bindVertexArray(null);
 if(cull)gl.enable(gl.CULL_FACE)}
