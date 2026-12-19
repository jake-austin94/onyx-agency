// Stone and steel share one studio environment. Sample a patch from the
// original onyx and a second vein pattern from the architectural sculpture.
float vein(V p){
 float x=161+76*sinf(.0091f*p.x-.006f*p.z+.0017f*p.y);
 float y=156+64*sinf(.0074f*p.y+.0035f*p.x+.0029f*p.z);
 float m=metal.at(x,y).lum();
 float k=hero.at(672+71*sinf(.005f*p.z+.008f*p.y),411+49*sinf(.006f*p.x-.007f*p.z+.003f*p.y)).lum();
 return (m*.85f+k*.54f)*(.54f+.38f*sinf(p.x*.015f+p.z*.004f));
}
float studio(V r,float spread){
 float u=r.x+.16f*r.z-.21f*r.y,v=r.y+.1f*r.x;
 float left=smooth((-.05f-u)*3)*smooth((.56f-v)*3);
 float softbox=.69f*bell((u+.69f)/(.11f+spread))+.09f*bell((u+.75f)/.32f)
  +.23f*bell((u+.48f)/(.013f+spread))+.36f*bell((u+.85f)/(.025f+spread));
 float top=.38f*bell((v+.75f)/(.062f+spread))*smooth(-r.z*4);
 float right=.5f*bell((u-.93f)/(.045f+spread))*smooth((r.z+.5f)*3)*smooth((.25f-v)*3);
 return softbox*left+top+right+.24f*bell((r.y-.83f)/(.055f+spread))*smooth(-r.z*5);
}
V mirror(V n,V v){return n*(2*n.dot(v))-v;}
V lightStone(V n,V tex,float edge,float brush=0){
 V r=mirror(n,{0,0,1});
 float fres=sq(1-fabs(n.z));
 float spec=studio(r,brush);
 float l=vein(tex);
 float ambient=.73f-.25f*n.y-.2f*n.x;
 float rim=fres*(34+37*bell((n.y+.58f)/.14f));
 return V{.96f,.98f,1}*(3+1.3f*ambient*l+spec*(118+125*fres)+rim+edge*(7+89*spec));
}
void orb(float p){
 float lift=sinf(pi*p);
 float tilt=-.42f+1.18f*p,angle=-.23f+.47f*p+.095f*cosf(p*2*pi);
 float si=sinf(angle),co=cosf(angle);
 float cy=299-7*lift,scale=1-.1f*lift;
 const float R=244;
 #pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  float x=(i+.5f)/S,y=(j+.5f)/S;
  V c=sphere.at(min(x,208.f),min(y,510.f));
  if(x>480)c=blend(c,sphere.at(max(x,738.f),min(y,510.f)),smooth((x-480)/270));
  c=c+grey(8*bell((x-455)/154)*bell((y-278)/184));
  if(y>505){
   float shade=bell((y-578)/20)*bell((x-487)/226);
   V floor=sphere.at(x,543.f+fabsf(y-543.f))*(1-lift*.22f);
   c=blend(c,floor,smooth((y-505)/41))+lime*(10*lift*shade);
  }
  V q=V{(x-480)/scale,(y-cy)/scale,0}.xy(-tilt);
  float best=-1000;int id=-99;bool cap=false; V hit;
  if(abs(q.x)<295&&abs(q.y)<352){
   // Parallel ray in the local coordinate system of each slice
   for(int k=-4;k<=4;k++){
    float half=k==4||k==-4?27:24;
    float gap=18*lift;
    float offset=k*gap;
    float X=q.x-lift*27*sinf(k*1.9f+5*p),Y=q.y-offset;
    if(abs(Y-k*60)>half+abs(si)*R+5)continue;
    float delta=R*R-X*X-Y*Y;
    if(delta<=0)continue;
    float z=sqrtf(delta);
    float a=Y*co+z*si;
    bool flat=abs(a-60*k)>half;
    if(flat){
     if(abs(si)<.000001f)continue;
     float edge=60*k+copysignf(half,si);
     float alt=(edge-Y*co)/si;
     if(abs(alt)>z)continue;
     z=alt;
    }
    float depth=z+offset*si;
    if(depth<=best)continue;
    best=depth;id=k;cap=flat;hit={X,Y*co+z*si,z*co-Y*si};
   }
  }
  if(id!=-99){
   float side=hit.y-id*60;
   float d=(abs(id)==4?27:24)-fabsf(side);
   float rot=p*3.9f+id*.82f+lift*sinf(id*1.6f)*1.45f;
   float radius=sqrtf(hit.x*hit.x+hit.z*hit.z);
   float distToEdge=cap?fabsf(R-sqrtf(hit.dot(hit))):d;
   V normal=cap?V{0,copysignf(1,side),0}:hit.unit();
   if(!cap)normal=blend(normal,V{0,copysignf(1,side),0},.6f*bell(d/1.45f)).unit();
   normal=normal.yz(angle).xy(tilt);
   V stone=hit.xz(rot);
   c=lightStone(normal,stone,bell(distToEdge/1.9f));
   bool led=(id==-2&&side>0)||(id==-1&&side<0)||(id==1&&side>0)||(id==2&&side<0);
   if(cap){
    c=c*(.32f+.43f*lift)+silver*(12*bell(distToEdge/2));
    if(led)c=c+lime*(52+128*bell(distToEdge/11)+22*lift);
   }else if(led) c=c+lime*((52+54*lift)*bell(d/2)+18*bell(d/14));
  }
  // Lit internal core visible through the gaps
  float core=sq(215-26*lift)-sq(q.x)-sq(q.y*.94f);
  if(core>0&&sqrtf(core)>best){
   float a=(q.y*co+sqrtf(core)*si)/(60+18*lift);
   float e=bell((abs(a)-1.5f)/.23f);
   c=grey(3+2*lift)+lime*((168+67*lift)*e+7*lift);
  }
  put(j*W+i,c);
 }
}

// A twisted square-section torus, swept in its local frame. Alternate faces
// are cut onyx and brushed metal. Reflection on the studio floor comes from
// the same frame's depth-tested object pass.
void ring(float p){
 fill(depth.begin(),depth.end(),0);
 float wobble=sinf(p*pi), tilt=.42f-.76f*p, inclination=.48f+.175f*wobble;
 Camera cam{{480,305,0},2200,0,0,-98-27*wobble};
 auto spin=[&](V x){return x.yz(inclination).xy(tilt);};
 constexpr int steps=384;
 auto vertex=[&](int k,int side,float s){
  float u=2*pi*k/steps;
  float a=u*.5f+side*pi*.5f-.33f+2.78f*p;
  V circle{cosf(u),0,sinf(u)};
  V axis{0,1,0};
  auto cross=[&](float t){return circle*cosf(t)+axis*sinf(t);};
  float h=95;
  V m=circle*313+cross(a)*h+cross(a+pi*.5f)*(h*s);
  V tangent=V{-sinf(u),0,cosf(u)}*(m.dot(circle))+(cross(a+pi*.5f)-cross(a)*s)*(h*.5f);
  V direction=cross(a+pi*.5f);
  V normal=direction.cross(tangent).unit();
  V pos=cam.project(spin(m)+cam.centre);
  return Point{pos,{u,s,float(side)},spin(normal)};
 };
 #pragma omp parallel for
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  float x=(i+.5f)/S,y=(j+.5f)/S;
  float light=bell((x-227)/217)*bell((y-426)/251);
  put(j*W+i,grey(5+13*light+4*bell((x-741)/200)));
 }
 for(int side=0;side<4;side++){
  auto shader=[&](float x,float y,V uv,V raw){
   V n=raw.unit();
   V v=V{480-x,305-y,cam.focal}.unit();
   float face=abs(n.dot(v)),grazing=sq(1-face);
   float rim=bell((1-abs(uv.y))*98);
   V r=mirror(n,v);
   float value=studio(r,.025f);
   float u=uv.x*180,s=uv.y*100;
   float brushed=fract(sinf(floorf(s*2.3f)*53.23f+floorf(u*.024f)*2.6f)*9827.f);
   V coord{u+84*side,s,97*cosf(uv.x)};
   V c;
   if(side%2){
    float sheen=studio(r,.17f);
    float reflection=.14f+.64f*sheen+.4f*value+.12f*bell((r.y+.47f)/.35f);
    float ao=.3f+.7f*smooth(n.y*-.45f+.51f+n.z*.22f);
    c=silver*(ao*reflection*(210+34*brushed)+grazing*58+rim*85);
   }else {
    c=lightStone(n,coord,rim);
    c=c*(.75f+.35f*face)+silver*(value*34);
   }
   if((side%2==1&&uv.y>.9f)||(side%2==0&&uv.y<-.9f)){
    float stripe=bell((abs(uv.y)-.983f)*45);
    float f=.18f+.82f*bell((r.y+.34f)/.33f);
    c=c+lime*(f*stripe*218+14*f);
   }
   return c;
  };
  for(int i=0;i<steps;i++)for(int j=-6;j<6;j++){
   auto a=vertex(i,side,j/6.f),b=vertex(i+1,side,j/6.f),c=vertex(i+1,side,(j+1)/6.f),d=vertex(i,side,(j+1)/6.f);
   tri(a,b,c,shader,true);tri(a,c,d,shader,true);
  }
 }
 int foot=0;
 for(int i=H*W-1;i>=0;i--)if(depth[i]>0){foot=i/W;break;}
 #pragma omp parallel for
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  if(depth[j*W+i]>0)continue;
  float x=(i+.5f)/S,y=(j+.5f)/S,ground=min(590.f,foot/S+12);
  float dy=y-ground;
  if(dy<-145)continue;
  float pool=(.77f*bell((x-240)/192)+.67f*bell((x-800)/112))*bell(dy/79);
  float dark=bell((x-494)/300)*bell(dy/38);
  V c=grey((6+48*pool)*(1-.88f*dark));
  if(dy>0){
   V spec{};
   for(int k=-6;k<=6;k++){
    int ix=clamp(i+int(k*S*(.32f+dy*.016f)),0,W-1),iy=clamp(int((ground-25-dy*.98f)*S+k),0,H-1);
    int index=(iy*W+ix)*3;
    if(depth[index/3]>0)spec=spec+V{float(pixels[index]),float(pixels[index+1]),float(pixels[index+2])};
   }
   c=c+spec*(.032f*smooth(dy/9)*bell(dy/71));
  }
  int k=(j*W+i)*3;
  put(k/3,blend({float(pixels[k]),float(pixels[k+1]),float(pixels[k+2])},c,smooth((dy+145)/88)));
 }
}
