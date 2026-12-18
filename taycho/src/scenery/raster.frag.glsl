precision highp float;
in vec2 uv;
out vec4 frag;
uniform sampler2D view;
void main() {
  vec3 color = texture(view, uv).rgb;
  color += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233))) * 43758.5453) - .5) * .006;
  frag = vec4(color, 1.);
}
