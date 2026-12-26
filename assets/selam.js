/* Latar halaman utama: Hutan Jonjot. Jonjot usus halus digambar 3D langsung oleh kartu grafis, tanpa gambar dan tanpa video.
   Jonjot bergoyang mengikuti kursor dan menyala bergelombang saat latarnya diketuk.
   Ketajamannya turun sendiri di perangkat yang lambat; tanpa kartu grafis, latar 2D yang lama tetap dipakai. */
(function () {
  'use strict';
  var V = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var F = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uR,uP;uniform float uT;uniform vec3 uS;
const float J=.52;const vec3 LAUT=vec3(.035,.085,.20);
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 rona(float h){return h<.33?vec3(1.,.50,.40):h<.66?vec3(.30,.85,.82):vec3(.66,.48,1.);}
/* petak jonjot diputar supaya tidak ada barisan lurus searah pandangan */
const mat2 PUTAR=mat2(.878,.479,-.479,.878);float gY,gI;vec2 gC,gF;
/* jarak ke jonjot di petak ini; setiap jonjot selalu muat di dalam petaknya sendiri */
float peta(vec3 p){
  vec2 g=PUTAR*p.xz/J,id=floor(g),f=(fract(g)-.5)*J;gF=f;float hs=h2(id),tg=1.15+hs*1.25+.35*sin(id.x*.35)*cos(id.y*.3);
  f-=(vec2(h2(id+7.),h2(id+13.))-.5)*.09;float y=clamp(p.y/tg,0.,1.);
  f-=(vec2(sin(uT*.9+id.x*.45+id.y*.3),cos(uT*.7+id.y*.4+id.x*.2))*.085+uP*.035)*y*y;
  float d=length(vec3(f.x,p.y-clamp(p.y,0.,tg),f.y))-mix(.078,.016,y),b=length(vec3(f.x,p.y-tg,f.y))-.043;gY=y;gI=hs;gC=(id+.5)*J;
  return min(min(d,b),p.y+.02);}
vec3 normal(vec3 p){vec2 e=vec2(.012,0.);float d=peta(p);return normalize(vec3(peta(p+e.xyy)-d,peta(p+e.yxy)-d,peta(p+e.yyx)-d));}
void main(){
  vec2 u=(gl_FragCoord.xy*2.-uR)/uR.y;
  vec3 ro=vec3(sin(uT*.1),3.5,uT*.55),rd=normalize(vec3(u.x+uP.x*.08+sin(uT*.09)*.1,u.y*.95-.30+uP.y*.05,1.35)),cah=vec3(0.);
  vec3 kabut=mix(LAUT*.75,LAUT*1.45,smoothstep(-.6,.5,u.y)*smoothstep(1.7,.1,abs(u.y-.12))),col=kabut;
  float t=rd.y<-.02?max(.1,(2.9-ro.y)/rd.y):40.,d=0.;
  /* melangkah paling jauh sampai batas petak di arah pandang, jadi tidak ada jonjot yang terlewat */
  vec2 ar=PUTAR*rd.xz;ar+=vec2(1e-4)*(step(0.,ar)*2.-1.);
  if(t<19.){for(int i=0;i<90;i++){vec3 p=ro+rd*t;d=peta(p);cah+=rona(gI)*smoothstep(.80,1.,gY)*(exp(-max(d,0.)*26.)*.075+exp(-max(d,0.)*8.)*.012)*exp(-t*.10)*smoothstep(.8,2.6,t);if(d<.003*t||t>19.)break;vec2 ke=(J*.5-sign(ar)*gF)/abs(ar);t+=min(d*.85,min(ke.x,ke.y)+.012);}
    if(t<19.&&d<.012*t){vec3 p=ro+rd*t,n=normal(p);peta(p);vec3 w=rona(gI);
      float dif=max(dot(n,normalize(vec3(-.4,.8,-.4))),0.),rim=pow(1.-max(dot(n,-rd),0.),2.),ujung=smoothstep(.93,1.,gY);
      float r=length(gC-uS.xy)-uS.z*5.5,riak=exp(-r*r*1.3)*exp(-uS.z*.75)*step(0.,uS.z);
      col=mix(vec3(.042,.105,.217),mix(vec3(.12,.30,.62),vec3(.52,.34,.88),gI),gY)*(.28+.7*dif)+w*(rim*.35*gY+ujung*1.05);
      col*=.25+.75*gY;col+=(w*.6+.35)*riak*(.25+gY);col=mix(col,kabut,1.-exp(-t*t*.0085));}}
  col+=cah;
  /* sari makanan yang melayang */
  for(int i=0;i<12;i++){float n=float(i),z=fract(h1(n)+uT*(.015+.018*h1(n+9.))),s=mix(.3,1.8,z);vec2 c=(vec2(h1(n+20.),h1(n+40.))*2.-1.)*vec2(uR.x/uR.y,1.)*s;c.y+=.05*sin(uT*.8+n);float r=mix(.003,.014,z),q=length(u-c);vec3 w=mod(n,3.)<1.?vec3(1.,.80,.42):mod(n,3.)<2.?vec3(.45,.95,.92):vec3(.85,.66,1.);col+=w*(smoothstep(r,r*.4,q)*.6+exp(-q*q/(r*r*14.))*.32)*smoothstep(0.,.2,z)*smoothstep(1.,.8,z);}
  float s=u.x*.8+u.y*.35;col+=vec3(.25,.5,.95)*.085*smoothstep(-.3,1.,u.y)*(sin(s*4.+uT*.15)*.5+.5)*(sin(s*9.-uT*.11)*.5+.5);
  vec2 k=u*vec2(.42,.6);col*=1.-.28*dot(k,k);
  gl_FragColor=vec4(pow(clamp(col,0.,1.),vec3(.88))+(h2(gl_FragCoord.xy)-.5)/200.,1.);}`;
  window.JP_selam = function (diam) {
    var c = document.createElement('canvas'), g = c.getContext('webgl', { antialias: false, alpha: false, depth: false, failIfMajorPerformanceCaveat: true }); if (!g) { return false; }
    function s(t, k) { var o = g.createShader(t); g.shaderSource(o, k); g.compileShader(o); g.attachShader(P, o); }
    var P = g.createProgram(); s(g.VERTEX_SHADER, V); s(g.FRAGMENT_SHADER, F); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) { return false; }
    g.useProgram(P); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    var l = g.getAttribLocation(P, 'p'), U = {}; g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0); ['uR', 'uP', 'uT', 'uS'].forEach(function (n) { U[n] = g.getUniformLocation(P, n); });
    c.className = 'selam'; c.setAttribute('aria-hidden', 'true'); document.body.insertBefore(c, document.body.firstChild);
    /* ketajaman bertingkat: dimulai sedang, turun kalau perangkat kewalahan, dan berhenti bergerak di tingkat terakhir */
    var TAJAM = [0.8, 0.6, 0.45, 0.34], tk = 0, T = 5 + Math.random() * 40, px = 0, py = 0, mx = 0, my = 0, sentuh = [0, 0, -1], lalu = 0, gbr = 0, jml = 0, n = 0, berat = 0, mati = false;
    function lukis() {
      var k = TAJAM[tk], w = Math.max(2, Math.round(innerWidth * k)), h = Math.max(2, Math.round(innerHeight * k)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      g.viewport(0, 0, w, h); g.uniform2f(U.uR, w, h); g.uniform2f(U.uP, px, py); g.uniform1f(U.uT, T); g.uniform3f(U.uS, sentuh[0], sentuh[1], sentuh[2]); g.drawArrays(g.TRIANGLES, 0, 3);
    }
    function turun() { berat = 0; n = 0; jml = 0; if (tk < TAJAM.length - 1) { tk++; } else { mati = true; } }
    function putar(t) {
      if (mati) { return; } requestAnimationFrame(putar);
      if (document.hidden || !lalu) { lalu = document.hidden ? 0 : t; gbr = t; return; }
      var beda = t - lalu; lalu = t; berat = beda > 85 ? berat + 1 : 0;
      if (berat > 3) { turun(); } else if (n > 12) { jml += beda; if (++n === 73) { if (jml / 60 > 27) { turun(); } n = 1; jml = 0; } } else { n++; }
      if (t - gbr < 31) { return; } /* paling banyak sekitar 30 gambar per detik */
      var dt = Math.min(0.08, (t - gbr) / 1000); gbr = t; T += dt; px += (mx - px) * Math.min(1, dt * 2.5); py += (my - py) * Math.min(1, dt * 2.5); if (sentuh[2] >= 0) { sentuh[2] += dt; if (sentuh[2] > 6) { sentuh[2] = -1; } }
      lukis();
    }
    addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2; }, { passive: true });
    addEventListener('pointerdown', function (e) {
      if (e.target.closest && e.target.closest('a,button,input,select,summary,.akun-kotak,.tentang,.maskot')) { return; }
      var a = innerWidth / innerHeight, dx = (e.clientX / innerWidth * 2 - 1) * a + px * 0.08 + Math.sin(T * 0.09) * 0.1, dy = (1 - e.clientY / innerHeight * 2) * 0.95 - 0.30 + py * 0.05; if (dy > -0.12) { dy = -0.12; }
      var j = (1.6 - 3.5) / dy; var tx = Math.sin(T * 0.1) + dx * j, tz = T * 0.55 + 1.35 * j; sentuh = [0.878 * tx - 0.479 * tz, 0.479 * tx + 0.878 * tz, 0];
    }, { passive: true });
    c.addEventListener('webglcontextlost', function () { mati = true; c.remove(); document.documentElement.classList.remove('ada-selam'); });
    lukis(); requestAnimationFrame(function () { c.classList.add('tampak'); });
    if (diam) { addEventListener('resize', lukis); } else { requestAnimationFrame(putar); }
    document.documentElement.classList.add('ada-selam'); return true;
  };
})();
