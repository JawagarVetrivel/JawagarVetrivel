#version 300 es
precision highp float;

uniform vec2 motion;
uniform vec4 photo;
uniform float compact;
uniform float flutes;
uniform sampler2D portrait;
in vec2 surface;
in float depth;
out vec4 color;

float band(float x, float center, float width) {
  float t = (x - center) / width;
  return exp(-t * t);
}

void main() {
  float u = surface.x;
  float y = surface.y;
  float d = depth / mix(.044, .071, compact);
  float rim = 1. - smoothstep(.38, 1.18, d);
  // The crest rounds over into vertical cylindrical flutes.
  float t = u * flutes - .45 * y + .34 * sin(y * 3.7 + u * 5. + motion.x);
  t += .22 * motion.x + .24 * rim;
  float s = 2. * fract(t) - 1.;
  float curve = sqrt(max(.0, 1. - s*s));
  vec3 n = normalize(vec3(s, .12 + .28 * rim, curve + .09));
  vec3 view = normalize(vec3(motion.x * .17, motion.y * .13, 1.));
  vec3 r = reflect(-view, n);
  vec3 ray = refract(-view, n, .67);
  float fresnel = pow(1. - abs(dot(n, view)), 3.);
  float light = .5 + .5 * sin(18.*u - 4.*y + 1.5*motion.y);
  float streak = sin(42.*u + 6.*y + 2.*motion.x);

  // Refraction samples the actual page portrait, with a small colour dispersion.
  vec2 uv = (surface - photo.xy) / photo.zw;
  uv.y = 1. - uv.y;
  uv += vec2(ray.x * .048, .004 * s + .012 * streak + ray.y * .035);
  vec4 texel = textureLod(portrait, uv, 2.9);
  float mask = smoothstep(.0,.01,uv.x) * (1. - smoothstep(.95,1.,uv.x));
  vec3 body = mix(vec3(.52,.42,.86), vec3(.80,.71,.96), light);
  body = mix(body, texel.rgb, .82 * texel.a * mask);
  body *= .85 + .12 * r.x + .08 * streak;
  body += vec3(.01,.045,.12) * (1.-curve);
  vec3 ice = vec3(.72,.87,1.);
  vec3 pink = vec3(1.,.48,.97);
  body += ice * (.16 * band(s, -.65, .23) + .27 * band(s, -.74, .09));
  body += pink * (.26 * band(s,.39 + .16 * streak,.24) + .32 * band(s,.3 + .13*streak,.075));
  body += vec3(.25,.2,.38) * fresnel;
  body += (.20+.12*light)*vec3(.86,.83,1.) * band(r.x,.23+.36*streak,.28);
  body += vec3(1.,.84,.93) * (.1 + .35*light) * band(d, 1. + s*.26,.21);
  body += vec3(.19,.15,.23) * band(r.z,-.62,.24);

  float shine = band(u, .71 + .22*motion.x, .055);
  vec3 lip = mix(vec3(.49,.39,.8),vec3(.86,.78,1.),.58+.25*streak+.17*light);
  lip *= .96 + .04 * cos(6.28*d);
  lip += vec3(1.,.68,.73) * (.13*band(d,.23,.15) + .21*band(d,.87,.062));
  lip += vec3(.77,.86,1.) * (.24*band(d,.09,.07)+.17*band(d,.69,.06));
  lip += shine * vec3(.97,.64,.87) * band(d,.24,.36);
  vec3 glass = mix(body,lip,rim);
  glass += vec3(.95,.78,.9) * band(d,.93 + .07*s,.09) * .21;
  glass += vec3(.19,.12,.22) * band(d,.02,.06);
  color = vec4(glass * vec3(.99,.982,1.), 1.);
}
