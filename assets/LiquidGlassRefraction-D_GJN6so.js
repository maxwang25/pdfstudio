import{t as e}from"./react-BWPDF9mI.js";var t=e(),n=`.bottom-toolbar.mobile-floating-dock,.selection-capsule`,r=`#version 300 es
layout(location=0) in vec2 a_pos;
out vec2 v_uv;
void main(){ v_uv = a_pos * 0.5 + 0.5; gl_Position = vec4(a_pos, 0.0, 1.0); }`,i=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 outColor;
uniform sampler2D u_tex;
uniform vec2 u_size;      // surface size in device px
uniform vec2 u_texSize;   // expanded capture size in device px
uniform vec2 u_texOffset; // surface origin inside capture, device px
uniform float u_radius;
uniform float u_dark;
uniform float u_strength;
uniform float u_alpha;
uniform float u_frost;
uniform float u_scale;    // device px per CSS px

float roundedBox(vec2 p, vec2 halfSize, float r){
  vec2 q = abs(p) - (halfSize - r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
vec2 sdfGradient(vec2 p, vec2 halfSize, float r){
  float e = 1.25;
  float dx = roundedBox(p + vec2(e,0.0), halfSize, r) - roundedBox(p - vec2(e,0.0), halfSize, r);
  float dy = roundedBox(p + vec2(0.0,e), halfSize, r) - roundedBox(p - vec2(0.0,e), halfSize, r);
  vec2 g = vec2(dx, dy);
  float len = length(g);
  return len > 0.0001 ? g / len : vec2(0.0, 1.0);
}
vec2 toTex(vec2 surfacePx){
  // v_uv is bottom-origin; capture canvas is top-origin and uploaded
  // with FLIP_Y, so convert surface px (bottom-origin) through the
  // expanded capture rect explicitly.
  vec2 capturePx = u_texOffset + vec2(surfacePx.x, u_size.y - surfacePx.y);
  return vec2(capturePx.x / u_texSize.x, 1.0 - capturePx.y / u_texSize.y);
}
vec3 frost(vec2 surfacePx, float radiusCss){
  // 4x downsampled capture does the heavy frost; a poisson ring removes the
  // remaining glyph silhouettes without a costly wide kernel.
  
  vec2 texel = vec2(1.0) / u_texSize;
  float r = radiusCss * u_scale;
  vec3 sum = texture(u_tex, toTex(surfacePx)).rgb * 0.36;
  vec2 taps[8];
  taps[0]=vec2( 1.00, 0.00); taps[1]=vec2(-1.00, 0.00);
  taps[2]=vec2( 0.00, 1.00); taps[3]=vec2( 0.00,-1.00);
  taps[4]=vec2( 0.71, 0.71); taps[5]=vec2(-0.71, 0.71);
  taps[6]=vec2( 0.71,-0.71); taps[7]=vec2(-0.71,-0.71);
  for(int i=0;i<8;i++){
    vec2 px = surfacePx + taps[i] * r * 0.72;
    sum += texture(u_tex, toTex(px)).rgb * 0.08;
  }
  return sum;
}
vec3 grade(vec3 c){
  float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(luma), c, 1.30);
  c = (c - 0.5) * 0.94 + 0.5;
  vec3 tint = mix(vec3(0.975, 0.982, 0.995), vec3(0.145, 0.155, 0.185), u_dark);
  // Adaptive legibility: lift dark backdrops in light theme and
  // pull bright backdrops down in dark theme, so labels never sit
  // on a same-luma wash (the black-band capsule flaw).
  float lift = mix(smoothstep(0.75, 0.15, luma) * 0.42, smoothstep(0.25, 0.85, luma) * 0.34, u_dark);
  return mix(c, tint, clamp(mix(0.28, 0.48, u_dark) + lift, 0.0, 0.82));
}
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
void main(){
  vec2 p = (v_uv - 0.5) * u_size;
  vec2 halfSize = u_size * 0.5;
  float sd = roundedBox(p, halfSize, u_radius);
  if(sd > 0.75) discard;
  float inside = -sd;
  vec2 normal = sdfGradient(p, halfSize, u_radius);
  float bezel = clamp(min(u_size.x, u_size.y) * 0.40, 12.0 * u_scale, 30.0 * u_scale);
  float edgeT = clamp(1.0 - inside / bezel, 0.0, 1.0);
  float lens = edgeT * edgeT * (3.0 - 2.0 * edgeT);
  // Sample in surface pixel space (bottom-origin). The expanded
  // capture supplies real pixels outside the surface, so the rim
  // refracts instead of clamping/smearing the edge texels.
  vec2 surfacePx = v_uv * u_size;
  float maxDisp = (5.0 + 4.0 * u_strength) * u_scale;
  vec2 samplePx = surfacePx - normal * pow(lens, 1.35) * maxDisp;
  float frostRadius = mix(9.0, 15.0, lens) * u_frost;
  vec3 col = frost(samplePx, frostRadius);
  // Dispersion from the frosted field (never the sharp source).
  if(lens > 0.22){
    vec2 disp = normal * lens * 1.15 * u_scale;
    col.r = mix(col.r, frost(samplePx + disp, frostRadius).r, 0.38);
    col.b = mix(col.b, frost(samplePx - disp, frostRadius).b, 0.38);
  }
  col = grade(col);
  // Thin bezel light following the true SDF normal.
  float rim = smoothstep(2.6 * u_scale, 0.7 * u_scale, inside);
  float mainLight = pow(clamp(dot(normal, normalize(vec2(-0.68, 0.74))) * 0.5 + 0.5, 0.0, 1.0), 3.0);
  float echo = pow(clamp(dot(normal, normalize(vec2(0.68,-0.74))) * 0.5 + 0.5, 0.0, 1.0), 3.0);
  col += rim * (mainLight * 0.30 + echo * 0.13) * mix(1.0, 0.58, u_dark);
  col -= smoothstep(14.0 * u_scale, 0.0, inside) * clamp(-normal.y, 0.0, 1.0) * mix(0.045, 0.10, u_dark);
  col += (hash(floor(p / max(u_scale, 0.5))) - 0.5) * 0.012;
  // Near-opaque: translucency is simulated by the frosted sampled
  // backdrop in RGB. Low alpha would let the sharp page bleed
  // through underneath and destroy the frost.
  float alpha = clamp(u_alpha + lens * 0.025, 0.0, 0.995);
  alpha *= smoothstep(0.75, -0.75, sd);
  outColor = vec4(clamp(col, 0.0, 1.0), alpha);
}`;function a(e){return e.classList.contains(`selection-capsule`)?{kind:`capsule`,strength:.8,alpha:.965}:{kind:`dock`,strength:1,alpha:.965}}function o(){return(0,t.useEffect)(()=>{let e=new URLSearchParams(window.location.search),t=document.documentElement,o=e=>{t.dataset.liquidGlass=`fallback-css`,window.__pdfStudioLiquidGlass={active:!1,fallback:e}};if(e.get(`glass`)===`css`){o(`query`);return}if(window.matchMedia(`(prefers-reduced-transparency: reduce)`).matches){o(`reduced-transparency`);return}let s=document.createElement(`canvas`),c=null;try{c=s.getContext(`webgl2`,{alpha:!0,antialias:!1,depth:!1,stencil:!1,preserveDrawingBuffer:!1})}catch{c=null}if(!c){o(`no-webgl2`);return}let l=(e,t)=>{let n=c.createShader(e);if(c.shaderSource(n,t),c.compileShader(n),!c.getShaderParameter(n,c.COMPILE_STATUS))throw Error(c.getShaderInfoLog(n)||`shader`);return n},u;try{if(u=c.createProgram(),c.attachShader(u,l(c.VERTEX_SHADER,r)),c.attachShader(u,l(c.FRAGMENT_SHADER,i)),c.linkProgram(u),!c.getProgramParameter(u,c.LINK_STATUS))throw Error(c.getProgramInfoLog(u)||`link`)}catch(e){o(`shader:${e instanceof Error?e.message:`error`}`);return}c.useProgram(u);let d=c.createVertexArray();c.bindVertexArray(d);let f=c.createBuffer();c.bindBuffer(c.ARRAY_BUFFER,f),c.bufferData(c.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),c.STATIC_DRAW),c.enableVertexAttribArray(0),c.vertexAttribPointer(0,2,c.FLOAT,!1,0,0);let p=c.createTexture();c.bindTexture(c.TEXTURE_2D,p),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_MIN_FILTER,c.LINEAR),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_MAG_FILTER,c.LINEAR),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_WRAP_S,c.CLAMP_TO_EDGE),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_WRAP_T,c.CLAMP_TO_EDGE);let m=e=>c.getUniformLocation(u,e),h=m(`u_size`),g=m(`u_texSize`),_=m(`u_texOffset`),v=m(`u_scale`),y=m(`u_radius`),b=m(`u_dark`),x=m(`u_strength`),S=m(`u_alpha`),C=m(`u_frost`),w=document.createElement(`canvas`),T=w.getContext(`2d`,{alpha:!1}),E=document.createElement(`canvas`),D=E.getContext(`2d`,{alpha:!1}),O=new Map,k={frames:0,renders:0,totalMs:0,maxMs:0,textureBytes:0,surfaces:0},A=0,j=performance.now()+1200,M=!1,N=e=>{e.canvas.remove(),e.el.classList.remove(`has-liquid-refraction`),O.delete(e.el)},P=e=>{[...O.values()].forEach(N),o(e)},F=e=>{e.preventDefault(),P(`context-lost`)};s.addEventListener(`webglcontextlost`,F);let I=()=>{if(t.dataset.visual!==`ios27`){[...O.values()].forEach(N),t.dataset.liquidGlass=`inactive-theme`;return}let e=new Set;document.querySelectorAll(n).forEach(t=>{if(t.closest(`.app-header`))return;let n=t.getBoundingClientRect();if(!(n.width<24||n.height<20)&&getComputedStyle(t).visibility!==`hidden`&&(e.add(t),t.classList.add(`has-liquid-refraction`),!O.has(t))){let e=document.createElement(`canvas`);e.className=`liquid-glass-refraction`,e.setAttribute(`aria-hidden`,`true`);let n=(t,n)=>e.style.setProperty(t,n,`important`);n(`position`,`absolute`),n(`inset`,`0`),n(`width`,`100%`),n(`height`,`100%`),n(`margin`,`0`),n(`padding`,`0`),n(`border`,`0`),n(`z-index`,`-1`),n(`pointer-events`,`none`),n(`display`,`block`);let r=e.getContext(`2d`);if(!r)return;t.append(e),t.classList.add(`has-liquid-refraction`),O.set(t,{el:t,canvas:e,ctx:r,kind:a(t).kind,lastKey:``})}}),[...O.values()].forEach(t=>{e.has(t.el)&&t.el.isConnected||N(t)}),k.surfaces=O.size},L=(e,t)=>{let n=null,r=0;return document.querySelectorAll(`canvas:not(.liquid-glass-refraction)`).forEach(i=>{if(e.el.contains(i))return;let a=i.getBoundingClientRect(),o=Math.max(0,Math.min(t.right,a.right)-Math.max(t.left,a.left))*Math.max(0,Math.min(t.bottom,a.bottom)-Math.max(t.top,a.top)),s=o*(i.classList.contains(`pdf-canvas`)?4:1);o>400&&s>r&&(n=i,r=s)}),n},R=(e,t)=>{let n=e.el.getBoundingClientRect();if(n.width<24||n.height<20||n.bottom<0||n.top>window.innerHeight)return;let r=L(e,n),i=r?.getBoundingClientRect(),o=[n.left,n.top,n.width,n.height,i?.left??0,i?.top??0,i?.width??0,i?.height??0,r?.width??0,r?.height??0,+!!t].map(e=>Math.round(e*2)/2).join(`|`);if(o===e.lastKey)return;e.lastKey=o;let l=performance.now(),u=e.kind===`drawer`?42e4:2e5,d=Math.min(window.devicePixelRatio||1,1.25);d=Math.min(d,Math.sqrt(u/Math.max(1,n.width*n.height))),d=Math.max(.5,d);let f=Math.max(2,Math.round(n.width*d)),m=Math.max(2,Math.round(n.height*d)),O=Math.round(34*d),A=f+O*2,j=m+O*2;(e.canvas.width!==f||e.canvas.height!==m)&&(e.canvas.width=f,e.canvas.height=m),w.width=A,w.height=j;let M=T.createLinearGradient(0,0,A,j);if(t?(M.addColorStop(0,`#17181c`),M.addColorStop(.55,`#101114`),M.addColorStop(1,`#1b1d24`)):(M.addColorStop(0,`#f2f2f5`),M.addColorStop(.55,`#e7e9ee`),M.addColorStop(1,`#eef1f6`)),T.fillStyle=M,T.fillRect(0,0,A,j),r&&i){let e=Math.max(n.left-34,i.left),t=Math.max(n.top-34,i.top),a=Math.min(n.right+34,i.right)-e,o=Math.min(n.bottom+34,i.bottom)-t;if(a>0&&o>0){let s=(e-i.left)/i.width*r.width,c=(t-i.top)/i.height*r.height,l=a/i.width*r.width,u=o/i.height*r.height;try{T.drawImage(r,s,c,l,u,(e-n.left+34)*d,(t-n.top+34)*d,a*d,o*d)}catch{}}}s.width=f,s.height=m,c.viewport(0,0,f,m),c.bindTexture(c.TEXTURE_2D,p),c.pixelStorei(c.UNPACK_FLIP_Y_WEBGL,!0),E.width=Math.max(2,Math.round(A/4)),E.height=Math.max(2,Math.round(j/4)),D.imageSmoothingEnabled=!0,D.imageSmoothingQuality=`high`,D.drawImage(w,0,0,E.width,E.height),c.texImage2D(c.TEXTURE_2D,0,c.RGBA,c.RGBA,c.UNSIGNED_BYTE,E);let N=parseFloat(getComputedStyle(e.el).borderTopLeftRadius)||24,{strength:P,alpha:F}=a(e.el);c.uniform2f(h,f,m),c.uniform2f(g,E.width*4,E.height*4),c.uniform2f(_,O,O),c.uniform1f(v,d),c.uniform1f(y,Math.min(N*d,Math.min(f,m)/2)),c.uniform1f(b,+!!t),c.uniform1f(x,P),c.uniform1f(S,F),c.uniform1f(C,e.kind===`drawer`?1.35:e.kind===`toast`?1.1:1),c.clearColor(0,0,0,0),c.clear(c.COLOR_BUFFER_BIT),c.drawArrays(c.TRIANGLE_STRIP,0,4),e.ctx.clearRect(0,0,f,m),e.ctx.drawImage(s,0,0);let I=performance.now()-l;k.renders+=1,k.totalMs+=I,k.maxMs=Math.max(k.maxMs,I),k.textureBytes=Math.max(k.textureBytes,f*m*4)},z=()=>{if(A=0,!(M||document.visibilityState!==`visible`)){try{I();let e=t.dataset.theme===`dark`;O.forEach(t=>R(t,e)),t.dataset.liquidGlass=O.size?`webgl2`:`idle`,window.__pdfStudioLiquidGlass={active:!0,renderer:`webgl2-shared-context`,algorithm:`sdf-lens-expanded-downsample-frost-v2`,captureMarginCss:34,contexts:1,surfaces:k.surfaces,surfaceKinds:[...O.values()].map(e=>e.kind),renders:k.renders,avgRenderMs:k.renders?k.totalMs/k.renders:0,totalRenderMs:k.totalMs,maxRenderMs:k.maxMs,peakTextureKiB:Math.round(k.textureBytes/1024)}}catch(e){P(`render:${e instanceof Error?e.message:`error`}`);return}performance.now()<j&&(A=requestAnimationFrame(z))}},B=(e=700)=>{j=Math.max(j,performance.now()+e),!A&&!M&&(A=requestAnimationFrame(z))},V=()=>B(),H=new MutationObserver(()=>B(450));H.observe(document.body,{childList:!0,subtree:!0,attributes:!0,attributeFilter:[`class`,`style`,`data-visual`,`data-theme`]});let U=new MutationObserver(()=>B(900));return U.observe(t,{attributes:!0,attributeFilter:[`data-visual`,`data-theme`]}),window.addEventListener(`scroll`,V,{passive:!0,capture:!0}),window.addEventListener(`resize`,V,{passive:!0}),window.addEventListener(`pointermove`,V,{passive:!0}),window.addEventListener(`touchmove`,V,{passive:!0}),document.addEventListener(`visibilitychange`,V),B(1400),()=>{M=!0,cancelAnimationFrame(A),H.disconnect(),U.disconnect(),window.removeEventListener(`scroll`,V,{capture:!0}),window.removeEventListener(`resize`,V),window.removeEventListener(`pointermove`,V),window.removeEventListener(`touchmove`,V),document.removeEventListener(`visibilitychange`,V),s.removeEventListener(`webglcontextlost`,F),[...O.values()].forEach(N),c?.getExtension(`WEBGL_lose_context`)?.loseContext(),delete t.dataset.liquidGlass}},[]),null}export{o as default};