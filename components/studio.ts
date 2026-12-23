// Orthographic studio scene. A sweep around a closed 3D curve makes the fluted
// ring. Its front and back halves share a depth buffer with the photo plane.
const header = `#version 300 es
precision highp float;
uniform float time;
uniform vec2 aim;
uniform float spin;
const float PI = 3.14159265;
const float radius = .743;
float height(float a) {
  float wave = .07*cos(a*2.+.7+spin+.35*sin(.61*time));
  float y = -.117 + (.31+aim.x*.095)*cos(a) - (.452+aim.y*.068)*sin(a)
       + wave + .027*sin(3.*a+.65*time+spin);
  // Keep even the largest pointer tilt inside the frame.
  float d = max(0., -.665-y);
  return y + d - d/(1.+11.*d);
}
vec3 center(float a) {
  return vec3(radius*cos(a),height(a),.59*sin(a));
}
`

const surface =
  header +
  `
out vec3 normal;
out vec3 tangent;
out vec3 point;
out float angle;
vec3 sweep(float a, float b) {
  vec3 T = normalize(center(a+.001)-center(a-.001));
  vec3 S = normalize(cross(T,vec3(0.,1.,0.)));
  vec3 H = cross(S,T);
  float twist = .32*time + a*1.5 + spin;
  float r = .166 + .028*cos(3.*a + time*.37 + spin) + .019*sin(2.*a+spin);
  float x = r * 1.05 * cos(b);
  float y = r * .83 * sin(b);
  return center(a) + (S*cos(twist)+H*sin(twist))*x + (H*cos(twist)-S*sin(twist))*y;
}
void main() {
  float a = 2.*PI * float(gl_VertexID / 57) / 192.;
  float b = 2.*PI * float(gl_VertexID % 57) / 56.;
  point = sweep(a,b);
  tangent = normalize(sweep(a+.002,b)-sweep(a-.002,b));
  normal = normalize(cross(tangent, sweep(a,b+.002)-sweep(a,b-.002)));
  if (dot(normal,point-center(a))<0.) normal = -normal;
  angle=a;
  gl_Position=vec4(point.xy,-point.z,1.);
}`

// Studio softboxes reflected by the brushed cobalt surface and chrome satellites.
const lighting = `
float band(float x, float width) { return exp(-pow(abs(x)/width,2.)); }
vec3 finish(vec3 N, vec3 P, float silver) {
  vec3 R = reflect(vec3(0.,0.,-1.), N);
  vec3 L = normalize(vec3(-.5,.8,.45));
  float diff = max(0.,dot(L,N));
  float upper = R.y+.15*R.x+.14*sin(3.*R.x+P.y*3.+time*.25);
  float side = R.x+.4*R.y;
  float fill = .47+.43*R.y-.18*R.x;
  float soft = band(upper-.65,.23)+.5*band(side+.8,.2);
  float strip = band(upper-.4,.082)*.76+band(side-.69,.095)*.47;
  float edge = band(upper+.64,.12)*.73 + .29*band(side-.9,.08);
  float rim = pow(1.-max(N.z,0.),3.);
  vec3 cobalt = vec3(.025,.037,.36)+vec3(.075,.135,.59)*(diff+.48*fill);
  cobalt += vec3(.17,.21,.58)*soft + vec3(.42,.54,.91)*strip;
  cobalt += vec3(.13,.22,.85)*edge+vec3(.45,.48,.64)*rim;
  cobalt *= 1.-.4*band(upper+.27,.2);
  vec3 chrome = mix(vec3(.08,.08,.1),vec3(.95,.95,.96),smoothstep(-.1,.36,upper));
  chrome += .69*band(upper+.62,.39) + .45*strip + .12*edge;
  chrome -= .39*band(side+.5,.34);
  chrome = mix(chrome,vec3(.66,.72,.95),rim);
  return mix(cobalt, chrome, silver);
}`

const material =
  header +
  lighting +
  `
in vec3 normal;
in vec3 tangent;
in vec3 point;
in float angle;
out vec4 color;
void main() {
  vec3 N = normalize(normal);
  float phase = (angle - .033*time - spin*.15)*332.;
  float detail = 1. - smoothstep(1.5,4.6,fwidth(phase));
  float ridge = sin(phase);
  vec3 flutes = normalize(N + normalize(tangent)*ridge*.21);
  vec3 base = finish(N,point,0.);
  vec3 c = mix(base,finish(flutes,point,0.),detail*.42);
  c *= 1. - detail*(.22*pow(.5+.5*cos(phase),3.)-.035);
  c *= 1. - (1.-smoothstep(.19,.57,abs(point.x)))*(1.-smoothstep(-.35,.02,point.z))*.44;
  color=vec4(c,1.);
}`

const quad =
  header +
  `
out vec2 uv;
uniform vec3 rect;
void main(){
  uv = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  gl_Position=vec4((uv*2.-1.)*rect.z+rect.xy,0.,1.);
}`

const photograph =
  header +
  `
in vec2 uv;
out vec4 color;
uniform sampler2D portrait;
void main(){
  vec2 p=uv*2.-1.;
  float bottom = height(acos(clamp(p.x/radius,-1.,1.)));
  if(p.y < bottom) discard;
  vec2 tex = vec2(.5 + (p.x+.015)/1.32, (.867-p.y)/1.8266);
  if (tex.x<=0. || tex.x>=1. || tex.y<=0. || tex.y>=1.) discard;
  vec4 sampleColor=texture(portrait,tex);
  if(sampleColor.a<.2) discard;
  float shade = dot(sampleColor.rgb,vec3(.299,.587,.114));
  shade = smoothstep(.02,.965,shade)*.95 + .045;
  shade *= 1.-.44*exp(-10.*(p.y-bottom));
  color = vec4(vec3(shade)+vec3(.006,.004,.002),sampleColor.a);
}`

const sphere =
  header +
  lighting +
  `
in vec2 uv;
uniform float chrome;
out vec4 color;
void main(){
  vec2 p=uv*2.-1.;
  float r2 = dot(p,p);
  float alpha = 1.-smoothstep(1.-fwidth(r2),1.,r2);
  if (alpha==0.) discard;
  vec3 n=vec3(p,sqrt(1.-r2));
  color=vec4(finish(n,n*.05,chrome),alpha);
}`

function program(gl: WebGL2RenderingContext, vert: string, frag: string) {
  const prog = gl.createProgram()!
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vert],
    [gl.FRAGMENT_SHADER, frag],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(shader)!)
    gl.attachShader(prog, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog)!)
  const uniform = (key: string) => gl.getUniformLocation(prog, key)
  return {
    prog,
    rect: uniform('rect'),
    chrome: uniform('chrome'),
    aim: uniform('aim'),
    time: uniform('time'),
    spin: uniform('spin'),
  }
}

export function studio(gl: WebGL2RenderingContext, photo: HTMLImageElement) {
  const tube = program(gl, surface, material)
  const image = program(gl, quad, photograph)
  const orb = program(gl, quad, sphere)

  const indices: number[] = []
  for (let i = 0; i < 192; i++) {
    for (let j = 0; j < 56; j++) {
      const n = i * 57 + j
      indices.push(n, n + 57, n + 1, n + 1, n + 57, n + 58)
    }
  }
  const mesh = gl.createBuffer()
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW)

  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.enable(gl.BLEND)
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  function render(time: number, x: number, y: number, spin: number) {
    function use(p: typeof tube) {
      gl.useProgram(p.prog)
      gl.uniform1f(p.time, time)
      gl.uniform2f(p.aim, x, y)
      gl.uniform1f(p.spin, spin)
    }
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.enable(gl.DEPTH_TEST)
    use(image)
    gl.uniform3f(image.rect, 0, 0, 1)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    use(tube)
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0)
    gl.disable(gl.DEPTH_TEST)
    use(orb)
    function ball(left: number, top: number, r: number, silver: number) {
      gl.uniform3f(orb.rect, left, top, r)
      gl.uniform1f(orb.chrome, silver)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    ball(-0.634 - x * 0.055, 0.51 + Math.sin(time * 0.69) * 0.036 + y * 0.047, 0.096, 1)
    ball(0.71 + x * 0.052, -0.548 + Math.cos(time * 0.87) * 0.04 + y * 0.045, 0.111, 0)
    ball(0.59 + x * 0.027, 0.79 + Math.sin(time * 0.9) * 0.02, 0.043, 0)
  }
  return {
    render,
    dispose() {
      gl.deleteBuffer(mesh)
      gl.deleteTexture(texture)
      for (const p of [image, tube, orb]) gl.deleteProgram(p.prog)
    },
  }
}
