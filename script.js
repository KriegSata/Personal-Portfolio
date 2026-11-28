document.documentElement.classList.add('js-enabled');

function initNavToggle() {
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.getElementById('nav-menu');
  if (!toggle || !menu) return;
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  // Close the mobile menu after picking a link
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) {
      menu.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
}

function initFadeIn() {
  const sections = document.querySelectorAll('[data-fade]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) {
    sections.forEach((s) => s.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  sections.forEach((s) => observer.observe(s));
}

// Red/gold wave background for the hero. Falls back to the CSS red if WebGL is unavailable.
function initHeroGL() {
  const canvas = document.querySelector('.hero-canvas');
  const gl = canvas && canvas.getContext('webgl');
  if (!gl) return;

  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  // Dark red base, waves kept dim near the left so white text stays readable.
  const fs = `precision mediump float;
uniform vec2 r;uniform float t;uniform vec2 m;
void main(){
  vec2 uv=gl_FragCoord.xy/r;
  float w=0.;
  for(int i=1;i<5;i++){float f=float(i);
    w+=sin(uv.x*3.*f+t*.3*f+sin(uv.y*2.*f+t*.2))/f;}
  w+=.4*exp(-6.*distance(uv,m));
  vec3 red=vec3(.62,.05,.1);
  vec3 deep=vec3(.42,.03,.07);
  vec3 gold=vec3(.83,.69,.22);
  vec3 c=mix(deep,red,uv.y*.6+.3);
  float line=smoothstep(.05,0.,abs(fract(w*2.)-.5)-.42);
  c=mix(c,gold,line*(.25+.45*uv.x));
  gl_FragColor=vec4(c,1.);
}`;
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const v = compile(gl.VERTEX_SHADER, vs);
  const f = compile(gl.FRAGMENT_SHADER, fs);
  if (!v || !f) return;
  const prog = gl.createProgram();
  gl.attachShader(prog, v);
  gl.attachShader(prog, f);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(prog, 'r');
  const uT = gl.getUniformLocation(prog, 't');
  const uM = gl.getUniformLocation(prog, 'm');

  let mouse = [0.8, 0.5];
  canvas.parentElement.addEventListener('pointermove', (e) => {
    const b = canvas.getBoundingClientRect();
    mouse = [(e.clientX - b.left) / b.width, 1 - (e.clientY - b.top) / b.height];
  });

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5); // capped to keep it cheap on big screens
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  const draw = (ms) => {
    gl.uniform2f(uR, canvas.width, canvas.height);
    gl.uniform1f(uT, ms / 1000);
    gl.uniform2f(uM, mouse[0], mouse[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  resize();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    draw(0);
    window.addEventListener('resize', () => { resize(); draw(0); });
    return;
  }
  window.addEventListener('resize', resize);

  // Only animate while the hero is on screen.
  let visible = true;
  let frame = 0;
  const loop = (ms) => { draw(ms); frame = visible ? requestAnimationFrame(loop) : 0; };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !frame) frame = requestAnimationFrame(loop);
  }).observe(canvas);
  frame = requestAnimationFrame(loop);
}

initNavToggle();
initFadeIn();
initHeroGL();
