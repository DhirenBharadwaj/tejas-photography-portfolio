const c = document.querySelector("canvas"),
  gl = c.getContext("webgl"),
  btn = document.querySelector("button"),
  still = matchMedia("(prefers-reduced-motion: reduce)").matches;

const A = new Image(),
  B = new Image();

let W,
  H,
  d,
  p = null,
  last = -1e9,
  m,
  s,
  v = 0,
  rip = -1e9,
  rx = 0,
  ry = 0,
  grow = 0;

const mouse = matchMedia("(hover:hover) and (pointer:fine)").matches;

const vs = "attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}";

const fs = `precision highp float;varying vec2 u;uniform sampler2D A,B;uniform vec2 res,m,s,o;uniform float t,R,v,age;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 P=u*res;
vec2 w=vec2(n(P/150.+t*.6),n(P/150.-t*.5+7.))-.5;
vec2 q=P+w*(28.+v*20.);
vec2 ab=s-m;float k=clamp(dot(q-m,ab)/max(dot(ab,ab),1.),0.,1.);
float D=length(q-m-ab*k)-R*(1.-.25*k);
float on=smoothstep(1.,20.,R);float in_=(1.-smoothstep(-3.,3.,D))*on;
float edge=exp(-abs(D)/(R*.22))*on;
vec2 off=w*edge*(18.+v*20.);
float r=length(P-o),front=age*1400.;
float band=exp(-pow((r-front)/70.,2.))*max(0.,1.-age/1.6);
off+=normalize(P-o+.001)*sin((r-front)/22.)*band*42.;
for(int i=0;i<3;i++){float j=float(i),x=t*.7+j*.37,f=fract(x);
vec2 c=m+vec2((h(vec2(j,floor(x)))-.5)*R*.9,R*(.8+f*f*1.2));
float size=R*.075*(1.-f)*smoothstep(0.,.15,f);
float dd=length((P-c)*vec2(1.,.75))-size;
in_=max(in_,(1.-smoothstep(-1.5,1.5,dd))*on*step(.001,t)*step(.5,size));}
vec2 U=(P+off)/res;
vec3 col=mix(texture2D(A,U).rgb,texture2D(B,U).rgb,in_);
gl_FragColor=vec4(col+band*.08,1.);}`;

const pr = gl.createProgram();

for (const [ty, src] of [
  [gl.VERTEX_SHADER, vs],
  [gl.FRAGMENT_SHADER, fs],

]) {

  const sh = gl.createShader(ty);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  gl.attachShader(pr, sh);

}

gl.linkProgram(pr);
gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(
  gl.ARRAY_BUFFER,
  new Float32Array([-1, -1, 3, -1, -1, 3]),
  gl.STATIC_DRAW,);

gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
const L = (n) => gl.getUniformLocation(pr, n);
const tex = [0, 1].map((i) => {
  gl.activeTexture(gl.TEXTURE0 + i);
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  for (const [k, val] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
  ])

    gl.texParameteri(gl.TEXTURE_2D, k, val);
  gl.uniform1i(L(i ? "B" : "A"), i);
  return t;});

function layer(img, i) {

  const k = document.createElement("canvas"),

    g = k.getContext("2d");
  k.width = W * d;
  k.height = H * d;
  g.scale(d, d);

  const z = Math.max(W / img.width, H / img.height);

  g.drawImage(
    img,
    (W - img.width * z) / 2,
    (H - img.height * z) / 2,
    img.width * z,
    img.height * z,
  );

  gl.activeTexture(gl.TEXTURE0 + i);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, k);
}

const head = document.querySelector("h1"),
  wh = document.getElementById("w");

function fit() {
  head.style.fontSize = wh.style.fontSize = "100px";

  const f =
    100 *
      Math.min((W * (W < 600 ? 0.9 : 0.66)) / head.offsetWidth, H * 0.0016) +
    "px";
  head.style.fontSize = wh.style.fontSize = f;
}

function size() {
  d = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth;
  H = innerHeight;
  c.width = W * d;
  c.height = H * d;
  gl.viewport(0, 0, c.width, c.height);
  layer(A, 0);
  layer(B, 1);
  fit();
  const r = btn.getBoundingClientRect();
  rx = r.left + r.width / 2;
  ry = r.top + r.height / 2;
  document.body.style.setProperty("--x", rx + "px");
  document.body.style.setProperty("--y", ry + "px");
}
function frame(ms) {
  const t = ms / 1000,
    idle = ms - last > 3000;
  const show = (!mouse || ms - last < 250) && !document.querySelector(".loader:not(.done)");
  if (mouse && show && grow < 0.02 && p) {
    m = { ...p };
    s = { ...p };
  }
  grow += ((show ? 1 : 0) - grow) * (show ? 0.15 : 0.08);
  const g = mouse
    ? p || { x: -999, y: -999 }
    : p && !idle
      ? p
      : {
          x: W * (0.5 + (still ? 0 : Math.sin(t * 0.5) * 0.28)),
          y: H * (0.55 + (still ? 0 : Math.sin(t * 0.8) * 0.2)),
        };
  if (!m) {
    m = { ...g };
    s = { ...g };
  }
  m.x += (g.x - m.x) * 0.14;
  m.y += (g.y - m.y) * 0.14;
  s.x += (m.x - s.x) * 0.08;
  s.y += (m.y - s.y) * 0.08;
  v += (Math.min(1, Math.hypot(m.x - s.x, m.y - s.y) / 250) - v) * 0.1;
  gl.uniform2f(L("res"), W, H);
  gl.uniform2f(L("m"), m.x, m.y);
  gl.uniform2f(L("s"), s.x, s.y);
  gl.uniform2f(L("o"), rx, ry);
  gl.uniform1f(L("t"), still ? 0 : t);
  gl.uniform1f(
    L("R"),
    Math.max(0.01, grow * Math.max(70, Math.min(W * 0.1, H * 0.2))),
  );
  gl.uniform1f(L("v"), still ? 0 : v);
  gl.uniform1f(L("age"), still ? 9 : (ms - rip) / 1000);
  const b = wh.getBoundingClientRect();
  wh.style.setProperty("--mx", m.x - b.left + "px");
  wh.style.setProperty("--my", m.y - b.top + "px");
  wh.style.setProperty(
    "--r",
    grow * Math.max(70, Math.min(W * 0.1, H * 0.2)) + "px",
  );
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  requestAnimationFrame(frame);
}
const move = (e) => {
  p = { x: e.pageX, y: e.pageY };
  last = performance.now();
};
addEventListener("pointermove", move);
addEventListener("pointerdown", move);
function set(o) {
  document.body.classList.toggle("open", o);
  btn.setAttribute("aria-expanded", o);
  btn.setAttribute("aria-label", o ? "Back" : "Menu");
  rip = performance.now();
}
btn.onclick = () => set(!document.body.classList.contains("open"));
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && document.body.classList.contains("open"))
    set(false);
});
Promise.all(
  [
    [A, IMAGES.day],
    [B, IMAGES.night],
  ].map(
    ([i, src]) =>
      new Promise((r) => {
        i.onload = r;
        i.src = src;
      }),
  ),
).then(async () => {
  await Promise.allSettled([
    document.fonts.load("700 100px Rig"),
    document.fonts.load("100px Dirty"),
    document.fonts.load('700 100px "Lexend Exa"'),
    document.fonts.load("100px UnifrakturMaguntia"),
  ]);
  size();
  addEventListener("resize", size);
  requestAnimationFrame(frame);
});
