import { useEffect, useRef } from "react";

// A velvet stage curtain. Folds come from a warped sine; light comes from the
// slope of each fold. The pointer drags a ripple through the cloth.
const FRAG = `
precision highp float;
uniform vec2 size;
uniform float time;
uniform vec2 ptr;
uniform float pull;

float cloth(vec2 p) {
  float drop = 1.0 - p.y; // the hem swings more than the rail
  float sway = sin(p.y * 2.2 + time * 0.6 + p.x * 2.5) * 0.022 * drop
             + sin(p.y * 4.0 - time * 0.45 + p.x * 6.0) * 0.006;
  float d = p.x - ptr.x;
  float near = exp(-d * d * 14.0) * exp(-pow(p.y - ptr.y, 2.0) * 2.5);
  float x = p.x + sway + near * 0.05 * pull * sin(d * 16.0 - time * 2.0);
  float gather = x * 74.0 + sin(x * 9.0 + 0.6) * 2.4 + sin(x * 23.0) * 0.9;
  return sin(gather + 0.55 * sin(gather)) * 0.8
       + sin(gather * 2.0 + 1.1 + p.y * 1.5) * 0.12
       + sin(gather * 0.5 + 0.8) * 0.3;
}

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  vec2 p = vec2(uv.x * size.x / size.y * 0.62, uv.y);
  float e = 0.0012;
  float h = cloth(p);
  float slope = (cloth(p + vec2(e, 0.0)) - h) / e;
  vec3 n = normalize(vec3(-slope * 0.021, 0.0, 1.0));
  vec3 l = normalize(vec3(-0.62, 0.35, 0.7));
  float diff = max(dot(n, l), 0.0);
  float rim = pow(1.0 - n.z, 1.6);

  vec2 lamp = vec2(0.70 + sin(time * 0.16) * 0.05, 0.62);
  vec2 q = (uv - lamp) * vec2(1.25, 1.0);
  float pool = exp(-dot(q, q) * 3.2);

  vec3 deep = vec3(0.012, 0.085, 0.058);
  vec3 velvet = vec3(0.070, 0.365, 0.250);
  vec3 sheen = vec3(0.180, 0.760, 0.520);
  float fold = smoothstep(-1.0, 0.9, h);
  vec3 c = mix(deep, velvet, diff * (0.28 + 0.72 * fold));
  c *= 0.62 + pool * 0.85;
  c += sheen * rim * diff * (0.10 + pool * 0.42);
  // Keep the cloth darker behind the headline so the words stay readable.
  c *= mix(0.72, 1.0, smoothstep(0.18, 0.6, uv.x));
  if (size.x < size.y) c *= 0.78; // on phones the words sit over the brightest folds
  gl_FragColor = vec4(c, 1.0);
}`;

const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

export function Curtain() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const gl = canvas?.getContext("webgl", { antialias: false });
    if (!canvas || !host || !gl) return; // the CSS folds stay in place

    const program = gl.createProgram()!;
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERT],
      [gl.FRAGMENT_SHADER, FRAG],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    gl.enableVertexAttribArray(gl.getAttribLocation(program, "a"));
    gl.vertexAttribPointer(
      gl.getAttribLocation(program, "a"),
      2,
      gl.FLOAT,
      false,
      0,
      0,
    );
    const at = (name: string) => gl.getUniformLocation(program, name);
    const [uSize, uTime, uPtr, uPull] = ["size", "time", "ptr", "pull"].map(at);

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0.5, y: 0.5, pull: 0, target: 0 };
    let frame = 0;
    let last = 0;
    let onScreen = true;

    const draw = (ms: number) => {
      pointer.pull += (pointer.target - pointer.pull) * 0.06;
      pointer.target *= 0.985;
      gl.uniform2f(uSize, canvas.width, canvas.height);
      gl.uniform1f(uTime, ms / 1000);
      gl.uniform2f(
        uPtr,
        pointer.x * (canvas.width / canvas.height) * 0.62,
        pointer.y,
      );
      gl.uniform1f(uPull, pointer.pull);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (ms: number) => {
      frame = requestAnimationFrame(loop);
      if (ms - last < 30) return; // about 30 frames a second is plenty for cloth
      last = ms;
      draw(ms);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (!still && onScreen && !document.hidden)
        frame = requestAnimationFrame(loop);
    };
    const fit = () => {
      // Cloth is soft, so a low resolution looks the same and saves battery.
      const scale = Math.min(1, 1100 / host.clientWidth);
      canvas.width = Math.max(1, Math.round(host.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(host.clientHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw(still ? 4000 : performance.now());
    };
    const move = (e: PointerEvent) => {
      const box = host.getBoundingClientRect();
      pointer.x = (e.clientX - box.left) / box.width;
      pointer.y = 1 - (e.clientY - box.top) / box.height;
      pointer.target = 1;
    };

    const resize = new ResizeObserver(fit);
    resize.observe(host);
    const seen = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    seen.observe(host);
    document.addEventListener("visibilitychange", sync);
    if (!still) host.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      document.removeEventListener("visibilitychange", sync);
      host.removeEventListener("pointermove", move);
    };
  }, []);

  return <canvas ref={ref} className="curtain" aria-hidden="true" />;
}
