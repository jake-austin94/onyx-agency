// Pre-rendered 3D sequences. Coordinates for projection painting are given in
// a 960-unit camera gate. The reference photos also provide the surface maps.
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <string>
#include <vector>
using namespace std;
constexpr float pi=3.14159265f;
float sat(float a){return clamp(a,0.f,1.f);}
float sq(float a){return a*a;}
float bell(float a){return expf(-a*a);}
float smooth(float a){a=sat(a); return a*a*(3-2*a);}
float mix(float a,float b,float t){return a+(b-a)*t;}
float fract(float a){return a-floorf(a);}
struct V {
 float x=0,y=0,z=0;
 V operator+(V b)const{return{x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return{x-b.x,y-b.y,z-b.z};}
 V operator*(float s)const{return{x*s,y*s,z*s};}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V cross(V b)const{return{y*b.z-b.y*z,z*b.x-b.z*x,x*b.y-b.x*y};}
 V unit()const{return *this*(1/sqrtf(max(1e-9f,dot(*this))));}
 V xy(float a)const{return{x*cosf(a)-y*sinf(a),y*cosf(a)+x*sinf(a),z};}
 V xz(float a)const{return{x*cosf(a)-z*sinf(a),y,z*cosf(a)+x*sinf(a)};}
 V yz(float a)const{return{x,y*cosf(a)-z*sinf(a),z*cosf(a)+y*sinf(a)};}
 float lum()const{return .3f*x+.59f*y+.11f*z;}
};
V grey(float v){return {v,v,v};}
V blend(V a,V b,float t){return a+(b-a)*t;}
const V lime={.82,1,.09},silver={1,.991,.982};
struct Map{
 int w,h;
 vector<unsigned char> d;
 void load(string name,int W,int H){
  w=W;h=H; d.resize(w*h*3);
  FILE *file=fopen((name+".rgb").c_str(),"rb");
  if(!file||fread(d.data(),1,d.size(),file)!=d.size()){fprintf(stderr,"Missing texture %s\n",name.c_str());exit(1);} fclose(file);
 }
 V get(int i)const{auto p=d.data()+i*3;return{float(p[0]),float(p[1]),float(p[2])};}
 V at(float x,float y)const{
  x=clamp(x*(w/960.f)-.5f,0.f,w-1.01f); y=clamp(y*(w/960.f)-.5f,0.f,h-1.01f);
  int i=(int)y*w+(int)x;
  return blend(blend(get(i),get(i+1),fract(x)),blend(get(i+w),get(i+w+1),fract(x)),fract(y));
 }
} hero,glass,metal,sphere;
int W,H; float S;
vector<unsigned char> pixels;
void put(int i,V c){
 pixels[i*3]=clamp(c.x+.5f,0.f,255.f);pixels[i*3+1]=clamp(c.y+.5f,0.f,255.f);pixels[i*3+2]=clamp(c.z+.5f,0.f,255.f);
}
struct Point { V p,uv,n; };
// Scan convert perspective-correct triangles. Opaque solids with known
// occlusion order can also be drawn back to front without a depth buffer.
vector<float> depth;
template<class Shader> void tri(Point a,Point b,Point c,const Shader &shader,bool test=false){
 auto A=a.p,B=b.p,C=c.p;
 int l=max(0,int(min({A.x,B.x,C.x})*S)),r=min(W-1,int(max({A.x,B.x,C.x})*S));
 int t=max(0,int(min({A.y,B.y,C.y})*S)),e=min(H-1,int(max({A.y,B.y,C.y})*S));
 V m=B-A,n=C-A;
 float det=m.x*n.y-m.y*n.x;
 if(abs(det)<.00001f)return;
 for(int j=t;j<=e;j++)for(int i=l;i<=r;i++){
  float x=(i+.5f)/S,y=(j+.5f)/S;
  float s=((x-A.x)*n.y-(y-A.y)*n.x)/det;
  float u=(m.x*(y-A.y)-m.y*(x-A.x))/det,v=1-s-u;
  if(min({s,u,v})<-.00002f)continue;
  int k=j*W+i;
  v*=A.z;s*=B.z;u*=C.z;
  float d=v+s+u;
  if(test){if(d<depth[k])continue;depth[k]=d;}
  V uv=(a.uv*v+b.uv*s+c.uv*u)*(1/d);
  V normal=(a.n*v+b.n*s+c.n*u)*(1/d);
  put(k,shader(x,y,uv,normal));
 }
}
struct Camera{
 V centre;
 float focal,yaw,pitch,dolly;
 V project(V p)const{
  V q=(p-centre).xz(yaw).yz(pitch);
  float w=focal/(focal-q.z-dolly);
  return {centre.x+q.x*w,centre.y+q.y*w,w};
 }
 Point map(V corner,V move) const{
  V world=centre+(corner-centre)*(1-corner.z/focal);
  world.z=corner.z;
  return{project(world+move),corner,{}};
 }
};
float line(float x,float y,V a,V b){
 V v=b-a;v.z=0;
 V q=V{x-a.x,y-a.y,0}; q=q-v*sat(q.dot(v)/max(1e-7f,v.dot(v)));
 return sqrtf(q.dot(q));
}
#include "slabs.h"
#include "sculptures.h"
int main(int argc,char**argv){
 if(argc<5)return 2;
 string name=argv[1]; W=atoi(argv[2]); S=W/960.f;H=name=="architecture"?W*9/16:W*2/3;
 hero.load("architecture",1672,941);
 glass.load("glass",1320,880);sphere.load("sphere",1320,880);metal.load("metal",1320,880);
 pixels.resize(W*H*3);depth.resize(W*H);
 int frames=atoi(argv[3]);int first=atoi(argv[4]),last=argc>5?atoi(argv[5]):frames-1;
 for(int f=first;f<=last;f++){
  float t=f/(frames-1.f);
  if(name=="architecture")architecture(t);
  if(name=="glass")plates(t);
  if(name=="sphere")orb(t);
  if(name=="metal")ring(t);
  fwrite(pixels.data(),1,pixels.size(),stdout);
 }
}
