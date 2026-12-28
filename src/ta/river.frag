#version 300 es
precision highp float;
out vec4 color;
uniform vec2 resolution;
uniform float time;
uniform float flowSpeed;
uniform float pixelSize;
uniform float density;
uniform float foamWidth;
uniform int layer;

float hashCell(vec2 cell) {
  vec3 p = fract(vec3(cell.xyx) * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}
float hills(float x, float k) {
  return .04*sin(x*6.0+k) + .023*sin(x*13.0-k) + .009*sin(x*31.0+k);
}
// Pixel landscape reflected around the horizon, independent of the game textures.
vec3 skyline(vec2 p) {
  float x=p.x, y=p.y;
  vec3 sky=mix(vec3(1.,.62,.42),vec3(.54,.39,.64),smoothstep(-.04,.23,y));
  sky=mix(sky,vec3(.135,.142,.36),smoothstep(.16,.45,y));
  vec2 sun=p-vec2(.13,.126);
  sky+=vec3(.38,.19,.04)*exp(-length(sun)*6.2);
  if(length(sun)<.068) sky=vec3(1.,.95,.73);
  float cloud=hashCell(floor(p*vec2(7.,86.)));
  if(cloud>.70 && y<.28) sky+=vec3(.09,.046,.044)*(1.-smoothstep(.1,.9,cloud-.6));
  if(y>.24 && hashCell(floor(p*240.))>.9985) sky+=vec3(.52,.42,.36);
  if(y<.062+hills(x,2.1)+abs(x)*.082) sky=vec3(.47,.32,.53);
  if(y<.017+hills(x*1.45,-1.)+abs(x)*.11) sky=vec3(.28,.216,.43);
  // Pagoda profile with stepped eaves, columns and backlit windows.
  float u=abs(x+.265);
  if(u<.004 && y<.321) sky=vec3(.09,.08,.19);
  if(y>0. && y<.292) {
    float tier=floor(y/.058), v=fract(y/.058);
    float w=.101-tier*.012;
    float dx=u/w;
    float roof=.46+.38*pow(max(0.,1.-dx),2.)+.10*pow(dx,5.);
    if(dx<.59 || (dx<1.0 && v>roof-.14 && v<roof+.05) || (dx<.67 && v>.41 && v<roof))
      sky=vec3(.099,.084,.21);
    if(dx<.49 && v>.11 && v<.34 && fract(dx*7.)>.35) sky=vec3(1.,.56,.24);
  }
  float tree=hashCell(vec2(floor(x*49.),17.));
  float coast=.016+.17*pow(abs(x-.07),1.7);
  if (y<coast+tree*.027 && abs(x-.06)>.21) sky=vec3(.143,.104,.264);
  if (y<coast && abs(x-.06)>.20) {
    sky=vec3(.075,.064,.17);
    if(y<.016 && y>.006 && fract(x*19.)<.22) sky=vec3(1.,.61,.32);
  }
  return sky;
}

void main() {
  vec2 p=(gl_FragCoord.xy-resolution*vec2(.5,.6))/resolution.y;
  p=floor(p*264.)/264.;
  if (p.y>=0.) {
    color=vec4(skyline(p),1.);
    return;
  }
  // Project a flat XZ plane. Quantize positions in world units, never in local UVs.
  float depth=5.4/(.20-p.y);
  vec2 world=vec2(p.x*depth,depth);
  float tick=floor(time*8.)/8.;
  vec2 flow=vec2(0.,flowSpeed*tick);
  vec2 cell=floor((world-flow)/pixelSize);
  float broad=hashCell(floor(cell/vec2(4.,3.)));
  float slow=hashCell(floor((cell-flow/pixelSize*.3)/vec2(9.,7.)+vec2(23.,11.)));
  float patches=broad*.62+slow*.38;
  float flick=floor(time*2.5);
  float roll=hashCell(floor((world-flow)/(pixelSize*2.))+vec2(flick,flick*.37));
  float gleam=step(roll,density);
  float distanceToBank=5.95-abs(world.x);
  float breath=.35+.65*(.5+.5*sin(floor(time*1.6)*1.5707963));
  float band=floor(max(distanceToBank,0.)/pixelSize);
  float width=max(1.,ceil(foamWidth*breath/pixelSize));
  float foamPatch=hashCell(vec2(floor(world.y/(pixelSize*4.)),floor(time*.8)));
  float foam=(1.-step(width,band))*step(.24,foamPatch)*step(.0001,foamWidth);
  vec2 reflection=vec2(p.x,-p.y*.65)+vec2(patches-.5,broad-.5)*vec2(.13,.046);
  vec3 base=mix(vec3(.11,.16,.39),vec3(.12,.62,.70),-p.y*1.23);
  base=mix(base,skyline(reflection),.79+p.y*.72);
  base+=vec3(.35,.75,1.)*(patches-.5)*.18;
  base+=vec3(.95,.45,.13)*exp(-abs(p.x-.13)*9.)*step(.62,patches);
  if(layer==1) base=mix(vec3(.035,.065,.17),vec3(.14,.68,.80),patches);
  if(layer==2) base=vec3(.035,.045,.105);
  if(layer!=1) {
    base=mix(base,vec3(.65,.94,1.),foam*.86);
    base+=vec3(.55,.93,1.)*gleam*.54;
  }
  if(distanceToBank<0.) {
    vec2 tile=floor(vec2(world.x*1.65,world.y*.73));
    float brick=hashCell(tile);
    base=vec3(.085,.065,.17)+brick*vec3(.069,.057,.086);
    if (distanceToBank>-.21) base+=vec3(.32,.19,.18);
    if (distanceToBank<-.44 && distanceToBank>-1.1 && mod(world.y,3.8)<.58)
      base=vec3(.98,.54,.22);
    if (distanceToBank< -1.42) base*=.61;
  }
  color=vec4(base,1.);
}