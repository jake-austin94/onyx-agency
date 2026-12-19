void architecture(float t){
 float p=.55f*t+.45f*smooth(t), open=sinf(p*pi*1.f), glow=sinf(t*pi);
 Camera cam{{640,330,0},1450,.27f*p,-.066f*p,12*p};
 // Plinth and the pool of light behind the moving assembly
 #pragma omp parallel for
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  float x=(i+.5f)/S,y=(j+.5f)/S;
  V c;
  if(y>494-(x-148)*.074f && x>=148){
   c=hero.at(x,y);
   if(y<498&&y>494-(x-148)*.074f&&x>295){
    float pool=bell((x-670+85*p)/260);
    c=hero.at(198+fabsf(fmod(x,92)-46),493.5f+fmod(y,1.7f))*(.7f-.63f*pool);
    c=c+lime*(32*glow*bell((x-710+140*p)/90)*bell((y-489)/8));
    if(y>493+(x-148)*.038f)c=hero.at(x,y);
   }
  }else{
   c=hero.at(min(x,289.f),min(y,458.f));
   c=c+grey((26+8*open)*bell((x-625+50*p)/242)*bell((y-278)/207));
  }
  put(j*W+i,c);
 }
 // Project the eleven machined parts back through the original camera.
 // Where plates slide apart the reverse sides are brushed titanium.
 auto surface=[&](V motion,initializer_list<V> corners,int material=0,float intensity=1.f){
  auto pts=corners.begin();
  auto shader=[&](float x,float y,V uv,V){
   float u=uv.x,v=uv.y;
   float shine=bell((u+.27f*v-290-760*p)/104);
   V c=hero.at(u,v);
   if(material==1){ // machined interior
    c=hero.at(475+48*sinf(.005f*u),238+19*sinf(.047f*v))*(.092f+.18f*shine);
    c=c+lime*(24*bell((v-392+105*p)/29)*glow);
   }else if(material==2){ // narrow illuminated seam
    c=lime*(132+92*glow)+grey(25*shine);
   }else{
    float l=c.lum();
    c=c*(1-.16f*p+shine*(.9f+.003f*l)*open)+silver*(shine*open*(5+.085f*l));
    if(material==3)c=c+silver*(open*bell((u+.12f*v-372-364*p)/29)*69);
    float green=sat((c.y-c.z-7)*.041f);
    c=c+lime*(80*green*glow);
   }
   return c*intensity;
  };
  for(int i=1;i+1<int(corners.size());i++)
   tri(cam.map(pts[0],motion),cam.map(pts[i],motion),cam.map(pts[i+1],motion),shader);
 };
 V back={-20*p,35*open,-25*open}, lower={0,0,0},rhs={62*open,-5*open,-10*p};
 V mid={-12*open,-3*open,18*p},left={-58*open,-15*open,20*p};
 V tall={8*open,-31*open,24*open},arm={-74*open,-52*open,39*open};
 V bottom={-84*open,0,26*open},right={47*open,-19*open,28*open};
 // Rear tower
 surface(back,{{652,27,-158},{759,7,-100},{759,290,-100},{652,289,-158}});
 surface(back,{{759,7,-100},{905,82,-277},{905,246,-277},{759,290,-100}});
 surface(back,{{759,290,-100},{905,246,-277},{905,441,-277},{759,432,-100}},1);
 surface(back,{{652,289,-158},{759,290,-100},{759,432,-100},{652,432,-158}},1);
 surface(back,{{783,172,-131},{785,174,-134},{785,289,-134},{783,289,-131}},2);
 // Central brushed spine, below the glass
 surface(lower,{{494,256,-55},{767,229,-30},{767,475,-30},{494,473,-55}},1);
 surface(lower,{{499,267,-55},{764,238,-30},{764,239.5,-30},{499,268.5,-55}},2);
 surface(lower,{{497,361,-55},{764,340,-30},{764,342,-30},{497,363,-55}},2);
 // Right sleeve
 surface(rhs,{{784,241,-65},{860,232,-28},{860,465,-28},{784,470,-65}});
 surface(rhs,{{860,232,-28},{984,272,-160},{984,469,-160},{860,465,-28}});
 surface(rhs,{{784,302,-65},{860,291,-28},{860,465,-28},{784,470,-65}},1);
 surface(rhs,{{860,300,-28},{939,315,-108},{939,476,-108},{860,465,-28}},1);
 // Stone upright
 surface(left,{{438,303,2},{510,285,37},{510,414,37},{438,416,2}});
 surface(left,{{510,285,37},{587,296,-36},{587,413,-36},{510,414,37}},1);
 surface(left,{{438,303,2},{510,285,37},{587,296,-36},{491,307,-82}},1);
 // Glass fin
 surface(tall,{{581.5,80,49},{687,57,96},{687,343,96},{581.5,355,49}});
 surface(tall,{{687,57,96},{711,66,64},{711,341,64},{687,343,96}});
 surface(tall,{{581.5,177,49},{605,172,60},{605,354,60},{581.5,355,49}},1);
 surface(tall,{{581.5,355,49},{687,343,96},{711,341,64},{609,351,23}},1);
 // Suspended steel bar
 surface(arm,{{355,285,70},{604,245,180},{677,258,70},{437,309,-28}},1,.32f);
 surface(arm,{{355,225,70},{462,203,-40},{581,160,45},{675,202,71},{604,178,180}},1);
 surface(arm,{{604,178,180},{674,204,75},{674,258,75},{604,246,180}},1,.43f);
 surface(arm,{{355,225,70},{604,178,180},{604,246,180},{355,285,70}},3);
 surface(arm,{{439,277,-3},{642,245,104},{647,247,98},{444,279,-9}},2,.82f);
 // Piston
 surface(mid,{{510,281,95},{579,271,130},{579,411,130},{510,414,95}});
 surface(mid,{{579,271,130},{605,278,95},{605,409,95},{579,411,130}},1);
 surface(mid,{{510,281,95},{579,271,130},{553,259,95},{486,269,61}},1);
 // Footing
 surface(lower,{{426,419,21},{799,396,142},{909,429,5},{909,475,5},{799,492,142},{426,483,21}},1,.42f);
 surface(right,{{703,319,138},{818,305,183},{818,476,183},{703,482,138}},1);
 surface(right,{{703,319,138},{818,305,183},{818,329,183},{703,339,138}},3);
 surface(right,{{776,330,161},{818,328,183},{818,476,183},{776,477,161}},3);
 surface(right,{{818,305,183},{896,325,86},{896,470,86},{818,476,183}},3);
 surface(right,{{703,340,138},{780,332,161},{780,334,161},{703,342,138}},2);
 surface(right,{{703,479,138},{818,475,183},{818,477,183},{703,481,138}},2,.65f);
 // Front plinth and its returns
 surface(bottom,{{775,334,249},{800,343,215},{800,475,215},{775,478,249}},1);
 surface(bottom,{{440,416,141},{579,409,196},{579,412,196},{440,418,141}},2);
 surface(bottom,{{301,431,82},{579,411,196},{579,475,196},{490,491,160},{301,485,82}});
 surface(bottom,{{579,354,196},{775,334,249},{775,478,249},{579,475,196}});
 surface(bottom,{{496,473,161},{775,478,249},{775,493,249},{490,491,160}});
 // The strip lights spill across adjacent surfaces.
 auto spill=[&](V m,V a,V b,float power,float size){
  a=cam.map(a,m).p;b=cam.map(b,m).p;
  int x0=max(0,int((min(a.x,b.x)-size*2)*S)),x1=min(W,int((max(a.x,b.x)+size*2)*S));
  int y0=max(0,int((min(a.y,b.y)-size*2)*S)),y1=min(H,int((max(a.y,b.y)+size*2)*S));
  for(int j=y0;j<y1;j++)for(int i=x0;i<x1;i++){
   float x=(i+.5f)/S,y=(j+.5f)/S;
   float d=line(x,y,a,b);int k=(j*W+i)*3;
   float l=power*(.16f*bell(d/size)+.55f*bell(d/3)+bell(d/.86f));
   put(k/3,V{float(pixels[k]),float(pixels[k+1]),float(pixels[k+2])}+lime*l);
  }
 };
 spill(arm,{444,278,-5},{643,246,102},102*open,18);
 spill(back,{789,29,-136},{788,174,-135},140*glow,20);
 spill(bottom,{609,475,208},{771,479,246},185*open,14);
 spill(bottom,{469,418,148},{579,411,196},114*open,27);
}

// Laminated glass. Trace the camera rays to the slabs in depth order.
// Each projected upper contour includes the rounded return on the right.
struct Pane {float x,y,b,c,r,q,z;};
const Pane panes[]={
 {-56,244,482,389,550,82,286},
 {58,182,584,316,657,80,206},
 {166,136,661,263,729,77,121},
 {262,92,731,211,796,77,28},
 {350,61,786,166,849,74,-68},
 {432,33,833,126,890,69,-165},
 {507,12,888,90,946,67,-262},
 {581,-15,933,59,989,68,-354},
 {652,-39,977,23,1042,67,-468},
 {730,-64,1025,-14,1085,72,-560},
 {814,-87,1105,-43,1165,72,-670}
};
float contour(const Pane &a,float x){
 if(x<a.x||x>a.r)return 1e4;
 if(x<a.x+54){
  float u=1-(x-a.x)/54;
  return a.y+37*(1-sqrtf(max(0.f,1-u*u)))-5*u;
 }
 if(x>a.b){
  float u=(x-a.b)/(a.r-a.b);
  return a.c+a.q*(1-sqrtf(max(0.f,1-u*u)))+u*4;
 }
 return mix(a.y,a.c,(x-a.x-54)/(a.b-a.x-54));
}
void plates(float p){
 float wave=sinf(p*pi);
 Camera cam{{510,320,0},1520,.32f*(p-.49f),-.23f*(p-.49f),50*wave};
 fill(pixels.begin(),pixels.end(),6);
 for(int layer=10;layer>=0;layer--){
  auto a=panes[layer];
  float lift=wave*cosf(1.15f*layer-8.7f*p);
  V delta={-23*wave*lift, -64*lift+24*wave, -18*lift};
  auto face=[&](float x,float y){
   float z=a.z+(x-a.x)*.33f;
   return cam.map({x,y,z},delta);
  };
  auto shade=[&](float x,float y,V uv,V){
   float u=clamp(uv.x,a.x+.1f,a.r-.1f),v=uv.y;
   float edge=contour(a,u);
   float cover=layer?contour(panes[layer-1],u):1e4f;
   float d=max(0.f,v-edge);
   float h=min(d,a.r-u);
   float light=bell((x+80+sinf(layer*3.2f)*160-p*1180)/80);
   float refl=bell((y-700+770*p+layer*52)/53);
   float mask=smooth((cover-v-3)*.13f);
   V base=glass.at(u,v);
   if(layer&&mask<1){
    float safe=max(18.f,cover-edge-9);
    V ref=glass.at(u,edge+safe-2-fabsf(fmodf(d-safe,2*safe*.34f)-safe*.34f));
    V material=ref*(.29f+.42f*bell((u-260-50*layer)/90))+grey(2+51*refl+23*light);
    base=blend(material,base,mask);
   }
   if(u<a.x+22)base=base*(.32f+.68f*smooth((u-a.x)/12));
   float lighting=(.55f*light+.36f*refl)*(.3f+.7f*wave);
   float rim=bell(h/2.4f);
   V c=base*(.87f+lighting)+silver*((10+base.lum()*.27f)*lighting+rim*(12+lighting*135));
   if(layer==3){
    float distance=min(a.r-u,d*.76f);
    float led=bell((distance-11)/6)+.15f*bell(distance/25);
    c=c+lime*(led*(22+100*wave)+90*light*rim);
   }else if(layer==2||layer==4)c=c+lime*(22*wave*rim);
   return c;
  };
  // Subdivision follows the rounded glass edges, including the side face.
  for(int i=0;i<132;i++){
   auto edge=[&](int j){
    float x=a.x+.03f+(a.r-a.x-.06f)*(.5f-.5f*cosf(j*pi/132));
    return face(x,contour(a,x));
   };
   Point q=edge(i),r=edge(i+1),b=face(q.uv.x,850),c=face(r.uv.x,850);
   tri(q,r,b,shade);tri(r,b,c,shade);
  }
 }
}
