export const FULL = `#version 300 es
void main(){ gl_Position=vec4(vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.,0,1); }`;

/** The hole, its disk and the sky behind it. Alpha = how much background shows through. */
export const SCENE = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uPath,uExit,uNoise;
uniform vec2 uRes,uOff;
uniform vec3 uC,uR,uU,uF;
uniform float uDist,uCrit,uFocal,uTime,uRoll,uDim;
out vec4 o;
const float PI=3.14159265,PHI=9.8;
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec3 stars(vec3 d,float k,float cut,float size){
  vec3 q=d*k,c=floor(q);float h=h13(c);
  if(h<cut)return vec3(0);
  vec3 f=vec3(h13(c+7.),h13(c+13.),h13(c+29.))*.5+.25;
  float m=(h-cut)/(1.-cut);
  float s=smoothstep(size*(.5+m),0.,length(q-c-f));
  float tw=.75+.25*sin(uTime*(1.+m*3.)+h*900.);
  return mix(vec3(1,.78,.55),vec3(.68,.82,1),fract(h*77.))*s*(.25+m*m*m*3.)*tw;
}
vec3 sky(vec3 d){
  float px=uRes.y*uFocal*.5;
  vec3 c=stars(d,34.,.955,34.*1.7/px)+stars(d,72.,.965,72.*1.35/px)*.6;
  float n=textureLod(uNoise,d.xy*.31+.2,1.).g*.5+textureLod(uNoise,d.zy*.27+.6,1.).g*.5;
  float band=exp(-pow(dot(d,normalize(vec3(.35,.8,-.42)))*2.6,2.));
  float dust=textureLod(uNoise,d.xz*.9+d.y*.5,1.).r;
  c+=band*smoothstep(.35,.85,n)*mix(vec3(.045,.05,.11),vec3(.16,.085,.06),dust)*(.45+dust);
  return c;
}
vec4 disk(vec3 p,float r,vec3 cam,float lod){
  float a=atan(p.z,p.x);
  float w=2.1*pow(r,-1.5);
  float T=9.,f1=fract(uTime/T),f2=fract(uTime/T+.5);
  float rr=r*.115;
  float y1=(a+w*(f1-.5)*T*1.6)/(2.*PI),y2=(a+w*(f2-.5)*T*1.6)/(2.*PI);
  vec3 n1=textureLod(uNoise,vec2(rr,y1*2.),lod).rgb*.62+textureLod(uNoise,vec2(rr*4.3,y1*3.+.3),lod+1.).brg*.38;
  vec3 n2=textureLod(uNoise,vec2(rr+.37,y2*2.),lod).rgb*.62+textureLod(uNoise,vec2(rr*4.3+.1,y2*3.),lod+1.).brg*.38;
  vec3 n=mix(n1,n2,abs(f1*2.-1.));
  float gas=smoothstep(.22,.86,n.r*.7+n.b*.3);
  float edge=smoothstep(2.75,3.5,r)*smoothstep(13.,6.5,r);
  float v=sqrt(.5/(r-1.));
  vec3 vd=normalize(vec3(-p.z,0,p.x));
  float g=sqrt(max(.02,1.-1.5/r))/(1.-v*dot(vd,normalize(cam-p)));
  float heat=pow(3./r,1.15)*g*g*g*2.3;
  float I=(gas*gas*1.5+.1)*heat;
  float t=clamp(pow(3./r,.75)*g*1.05,0.,1.6);
  vec3 col=mix(vec3(1.,.24,.05),vec3(1.,.6,.24),smoothstep(.2,.75,t));
  col=mix(col,vec3(1.,.93,.82),smoothstep(.72,1.4,t));
  return vec4(col*I*edge*1.7,clamp((gas*1.1+.12)*edge,0.,.94));
}
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-uRes)/uRes.y-uOff;
  float cr=cos(uRoll),sr=sin(uRoll);
  uv=mat2(cr,-sr,sr,cr)*uv;
  vec3 d=normalize(uF*uFocal+uR*uv.x+uU*uv.y);
  float ca=-dot(d,uC);
  vec3 e2=d+uC*ca;float sa=length(e2);e2/=max(sa,1e-5);
  float al=atan(sa,ca),px=2./(uRes.y*uFocal);
  float s=al<uCrit?-sqrt((uCrit-al)/uCrit):sqrt((al-uCrit)/(PI-uCrit));
  float x=((s*.5+.5)*255.+.5)/256.;
  float phi=mod(atan(-uC.y,e2.y)+PI*2.,PI);
  vec3 col=vec3(0);float tr=1.;
  float base=log2(max(1.,uDist*px*512.*.5));
  for(int i=0;i<3;i++){
    float ph=phi+float(i)*PI;
    float u=texture(uPath,vec2(x,(ph/PHI*255.+.5)/256.)).r;
    if(u>.0769&&u<.364&&tr>.02){
      float r=1./u;
      vec3 p=(uC*cos(ph)+e2*sin(ph))*r;
      vec4 q=disk(p,r,uC*uDist,base*.5);
      col+=q.rgb*tr;tr*=1.-q.a;
    }
  }
  float open=smoothstep(uCrit-px,uCrit+px*1.5,al);
  float ex=texture(uExit,vec2(max(x,128.5/256.),.5)).r;
  float bg=tr*open;
  if(bg>.01)col+=sky(uC*cos(ex)+e2*sin(ex))*bg;
  // the thin ring of light that has circled the hole
  float ring=exp(-abs(al-uCrit*1.012)/(uCrit*.012+px));
  col+=vec3(1.,.72,.42)*ring*.5*(1.-smoothstep(1.4,2.4,uCrit));
  o=vec4(col*uDim,bg);
}`;

export const DOWN = `#version 300 es
precision mediump float;uniform sampler2D uT;uniform vec2 uRes;uniform float uCut;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy/uRes,e=.5/uRes;
vec3 c=(texture(uT,u+e*vec2(-1,-1)).rgb+texture(uT,u+e*vec2(1,-1)).rgb+texture(uT,u+e*vec2(-1,1)).rgb+texture(uT,u+e).rgb)*.25;
float l=max(c.r,max(c.g,c.b));o=vec4(min(c*max(0.,l-uCut)/max(l,.001),vec3(6.)),1);}`;

export const BLUR = `#version 300 es
precision mediump float;uniform sampler2D uT;uniform vec2 uRes,uDir;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy/uRes,d=uDir/uRes;vec3 c=texture(uT,u).rgb*.196;
c+=(texture(uT,u+d*1.41).rgb+texture(uT,u-d*1.41).rgb)*.297;c+=(texture(uT,u+d*3.29).rgb+texture(uT,u-d*3.29).rgb)*.0945;
c+=(texture(uT,u+d*5.2).rgb+texture(uT,u-d*5.2).rgb)*.0103;o=vec4(c,1);}`;

/** Final picture. The name is drawn here, seen through the hole's gravity. */
export const FINAL = `#version 300 es
precision highp float;
uniform sampler2D uT,uB,uB2,uName;
uniform vec2 uRes,uHole;uniform float uEin,uNameOn,uFall,uShow,uTime;
out vec4 o;
void main(){
  vec2 u=gl_FragCoord.xy/uRes;vec4 s=texture(uT,u);
  vec3 c=s.rgb+texture(uB,u).rgb*.55+texture(uB2,u).rgb*.75;
  if(uNameOn>.001){
    vec2 d=(gl_FragCoord.xy-uHole)/uRes.y;float r=length(d)+1e-4;
    // gravity: light passing close comes from further round the back
    float bend=uEin*uEin/(r*r)*exp(-r*r*3.2);
    vec2 q=d*(1.-bend);
    // and as you scroll the letters are wound in
    float k=uFall*uFall;
    q*=1./max(.02,1.-k*(.75+.35*exp(-r*2.)));
    float w=k*3.4*exp(-r*1.3);q=mat2(cos(w),-sin(w),sin(w),cos(w))*q;
    vec2 n=(uHole+q*uRes.y)/uRes;
    float cover=0.;
    if(all(greaterThan(n,vec2(0)))&&all(lessThan(n,vec2(1))))cover=texture(uName,vec2(n.x,1.-n.y)).a;
    vec3 ink=mix(vec3(.97,.93,.86),vec3(1.,.74,.42),smoothstep(uEin*2.6,uEin*.9,r));
    c=mix(c,ink*1.7*(1.+.9*smoothstep(uEin*1.8,uEin,r)),cover*uNameOn*mix(s.a,1.,.5)*smoothstep(uEin*.84,uEin*.98,r)*smoothstep(1.,.75,uFall));
  }
  c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);
  float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+uTime)*43758.5);
  o=vec4(pow(clamp(c,0.,1.),vec3(1./1.12))*uShow+(g-.5)/255.,1);
}`;
