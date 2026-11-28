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

// Raised red tiles with gold rims, inspired by laboiteaslides.fr. Runs on every .gl-tiles canvas;
// without WebGL the section keeps its plain CSS red.
// The red tops out near #D41524 (5.3:1 with white text); only the thin gold rims are lighter.
const TILE_SHADER = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 r;   // canvas size, px
uniform vec2 m;   // light position, px (y up)
uniform float t;  // seconds since the canvas first came into view
uniform float o;  // scroll parallax offset, px
float box(vec2 p, float b, float k) {
  vec2 q = abs(p) - b + k;
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - k;
}
float height(vec2 f) {
  float d = max(box(f, .46, .05), .03 - abs(f.x + f.y) * .7071); // groove from top-left to bottom-right (x + y = 0, y up)
  return smoothstep(0., .05, -d);
}
void main() {
  float s = max(r.x, r.y) / 4.5;          // tile size, px
  vec2 p = gl_FragCoord.xy + vec2(0., o); // tile space, shifted for parallax
  vec2 id = floor(p / s);
  vec2 f = p / s - id - .5;
  // Tiles rise from the centre outwards when the section first appears.
  float rise = clamp(t * 1.2 - distance(id + .5, (r * .5 + vec2(0., o)) / s) * .18, 0., 1.);
  rise = 1. - pow(1. - rise, 3.);
  // The tile under the light lifts a little.
  float lift = 1. - smoothstep(0., 1.3, distance((id + .5) * s, m + vec2(0., o)) / s);
  float e = 1. / s;
  float h = height(f);
  vec2 g = (vec2(height(f + vec2(e, 0.)), height(f + vec2(0., e))) - h) / e;
  vec3 n = normalize(vec3(-g * .04 * rise * (1. + 1.2 * lift), 1.));
  vec3 l = normalize(vec3(m - gl_FragCoord.xy, s));
  float diff = .5 * max(dot(n, l), 0.) + .5 * max(dot(n, normalize(vec3(-.4, .5, .75))), 0.);
  float rim = clamp(length(g) * .05, 0., 1.); // gold only on the bevels, never a hotspot on flat areas
  float spec = pow(max(dot(n, normalize(l + vec3(0., 0., 1.))), 0.), 40.) * rim * rise;
  vec3 base = mix(vec3(.70, .07, .12), vec3(.50, .03, .07), gl_FragCoord.y / r.y);
  vec3 c = base * (.45 + .65 * diff) * (.85 + .15 * h) * (1. + .08 * lift * h);
  gl_FragColor = vec4(mix(c, vec3(.83, .69, .22), min(spec * (.7 + .3 * lift), 1.)), 1.); // mix, not add: gold + red = orange
}`;

let motionPaused = false;

function initTiles(canvas) {
  const gl = canvas.getContext('webgl');
  if (!gl) return null;
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const v = compile(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}');
  const f = compile(gl.FRAGMENT_SHADER, TILE_SHADER);
  if (!v || !f) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, v);
  gl.attachShader(prog, f);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const [uR, uM, uT, uO] = ['r', 'm', 't', 'o'].map((name) => gl.getUniformLocation(prog, name));

  // The animation runs even when the OS asks for reduced motion (the Pause button covers that);
  // only the scroll parallax, the effect most likely to cause motion sickness, follows the setting.
  const parallax = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const section = canvas.parentElement;
  const light = [0, 0];
  let target = null; // pointer in canvas px (y up); null = idle drift
  let start = 0;
  let t = 0;
  let frame = 0;
  let visible = !('IntersectionObserver' in window);

  section.addEventListener('pointermove', (e) => {
    const b = canvas.getBoundingClientRect();
    const k = canvas.width / b.width;
    target = [(e.clientX - b.left) * k, (b.bottom - e.clientY) * k];
  });
  section.addEventListener('pointerleave', () => { target = null; });

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5); // capped to keep big screens cheap
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  const draw = () => {
    const b = canvas.getBoundingClientRect();
    gl.uniform2f(uR, canvas.width, canvas.height);
    gl.uniform2f(uM, light[0], light[1]);
    gl.uniform1f(uT, t);
    gl.uniform1f(uO, parallax ? -b.top * 0.35 * (canvas.width / b.width) : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const loop = (ms) => {
    start ||= ms;
    t = (ms - start) / 1000;
    const [x, y] = target || [
      canvas.width * (0.5 + 0.3 * Math.cos(t * 0.4)),
      canvas.height * (0.6 + 0.25 * Math.sin(t * 0.5)),
    ];
    light[0] += (x - light[0]) * 0.06;
    light[1] += (y - light[1]) * 0.06;
    draw();
    frame = visible && !motionPaused ? requestAnimationFrame(loop) : 0;
  };
  const play = () => {
    if (visible && !motionPaused && !frame) frame = requestAnimationFrame(loop);
  };

  resize();
  window.addEventListener('resize', () => {
    resize();
    if (!frame) draw();
  });
  // Only animate while the section is on screen.
  if (!visible) {
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      play();
    }).observe(canvas);
  }
  play();
  return { play };
}

function initMotionToggles(scenes) {
  const toggles = document.querySelectorAll('.motion-toggle');
  if (!scenes.length) return;
  toggles.forEach((button) => {
    button.hidden = false;
    button.addEventListener('click', () => {
      motionPaused = !motionPaused;
      toggles.forEach((b) => { b.textContent = motionPaused ? 'Play animation' : 'Pause animation'; });
      scenes.forEach((s) => s.play());
    });
  });
}

initNavToggle();
initFadeIn();
initMotionToggles([...document.querySelectorAll('.gl-tiles')].map(initTiles).filter(Boolean));
document.querySelectorAll('.year').forEach((el) => { el.textContent = new Date().getFullYear(); });
