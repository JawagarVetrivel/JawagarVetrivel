#version 300 es
precision highp float;
uniform vec2 motion;
uniform vec3 ripple;
uniform float compact;
out vec2 surface;
out float depth;

// Orthographic projection of the moving top edge and the base of the glass.
void main() {
  float u = float(gl_VertexID / 2) / 256.;
  float x = (u - 0.158) * 1.188;
  float top = .379 * (1. - exp(-4.95 * x))
      + .26 * smoothstep(.30, .75, x)
      + .119 * pow(max(0., (x - .80) * 5.), 2.8);
  float mobile = .24 + .088 * cos(5.5 * u + 1.4) + .365 * pow(u, 4.);
  top = mix(top, mobile, compact);
  float distanceX = u - ripple.x;
  float bend = exp(-distanceX * distanceX * 28.);
  float wake = ripple.y * sin(distanceX * 25. - ripple.z) * bend;
  top += motion.x * .027 + motion.y * (.068 * sin(u * 6.2) - .02);
  top += .069 * wake + .055 * bend * (1. - motion.y) * length(motion);
  float z = .085 * cos(5. * u - motion.x + .3 * wake);
  float y = mix(-.15, top, float(gl_VertexID % 2)) * (1. + z * .35);
  surface = vec2(u, y);
  depth = top * (1. + z * .35) - y;
  gl_Position = vec4(surface * 2. - 1., z, 1.);
}
