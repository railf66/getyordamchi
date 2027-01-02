// Лицо Малики в чате: пока она отвечает голосом, шар превращается в лицо, потом обратно.
// Картинка /malika-face.webp, координаты в шейдере рассчитаны на 864x1536. Без WebGL остаётся обычный шар.
(function(){
function MalikaGL(cv,img,N){
 var gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true});N=N||42000;
 function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o}
 function prog(v,f){var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw gl.getProgramInfoLog(p);return p}
 var U='precision highp float;uniform vec2 uRes,uOff;uniform float uS,uM,uT,uSrc,uMask,uAmp,uSway;';
 var RS='float rs(float a,float b,float x){return 1.-smoothstep(b,a,x);}',CL='vec2 cl(vec2 p){vec2 q=(p*uS+uOff)/uRes*2.-1.;return vec2(q.x,-q.y);}';
 var fp=prog(U+CL+'attribute vec2 a;varying vec2 p;void main(){p=a;gl_Position=vec4(cl(a),0.,1.);}',
 U+RS+`uniform sampler2D tex;uniform float uO,uW,uB;varying vec2 p;
 float h(vec2 c){return fract(sin(dot(c,vec2(12.98,78.23)))*43758.5);}
 float ns(vec2 c){vec2 i=floor(c),f=fract(c);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 float seg(float x,vec2 a,vec2 b){return mix(a.y,b.y,clamp((x-a.x)/(b.x-a.x),0.,1.));}
 float lidU(float x){return x<300.?seg(x,vec2(283,537),vec2(300,530)):x<318.?seg(x,vec2(300,530),vec2(318,525)):x<340.?seg(x,vec2(318,525),vec2(340,526)):x<360.?seg(x,vec2(340,526),vec2(360,538)):seg(x,vec2(360,538),vec2(381,556));}
 float lidL(float x){return x<300.?seg(x,vec2(283,537),vec2(300,551)):x<325.?seg(x,vec2(300,551),vec2(325,556)):seg(x,vec2(325,556),vec2(381,557));}
 void main(){
  vec2 q=p;
  // лёгкий поворот головы: ближние части сдвигаются сильнее
  vec2 e=(q-vec2(430.5,620.))/vec2(330.,420.);float dp=exp(-dot(e,e)*1.3);q.x-=uSway*dp*9.;q.y-=uSway*uSway*dp*3.;
  // рот
  float t=(q.x-430.5)/mix(80.,62.,uW);float y0=738.+11.*(1.-pow(min(abs((q.x-430.5)/81.),1.),6.))+3.*exp(-pow((q.x-430.5)/15.,2.));
  float H=uO*27.*pow(max(0.,1.-t*t),.75);float up=.2*H,lo=.8*H;vec4 inn=vec4(0.);
  float jaw=uO*20.*exp(-pow((q.x-430.5)/135.,2.));
  if(q.y<y0-up){q.y+=up*smoothstep(688.,y0-up,q.y);}
  else if(q.y>y0+lo){float d=mix(lo,jaw,smoothstep(y0+lo,845.,q.y))*(1.-smoothstep(855.,1000.,q.y));q.y-=d;}
  else{float a=smoothstep(0.,2.2,q.y-(y0-up))*smoothstep(0.,2.2,(y0+lo)-q.y);
   float v=(q.y-(y0-up))/max(H,.01);vec3 c=mix(vec3(.20,.045,.05),vec3(.07,.015,.02),v);
   float tl=min(H*.5,10.);float te=rs(tl+1.2,tl-1.2,q.y-(y0-up))*rs(.86,.55,abs(t));
   vec3 tc=vec3(.90,.85,.78)*(.78+.22*smoothstep(0.,6.,q.y-(y0-up)));tc*=1.-.10*smoothstep(.42,.5,abs(fract((q.x-430.5)/13.)-.5));
   c=mix(c,tc,te*smoothstep(3.,9.,H));c=mix(c,vec3(.52,.19,.19),smoothstep(.62,.98,v)*smoothstep(8.,18.,H)*.75*(1.-te));
   inn=vec4(c,a);q.y=q.y<y0?y0-1.:y0+1.;}
  // веки
  float ex=430.5-abs(q.x-430.5);
  vec3 col=texture2D(tex,q/vec2(864.,1536.),-.6).rgb;col=mix(col,inn.rgb,inn.a);
  if(uB>0.&&ex>278.&&ex<386.&&q.y>495.&&q.y<570.){float L=lidU(ex),B=lidL(ex)+2.5;float nl=mix(L,B,uB);float sd=smoothstep(280.,296.,ex)*rs(384.,372.,ex);
   float v=clamp((q.y-L+12.)/(B-L+12.),0.,1.);vec3 sk=texture2D(tex,vec2(300.+(ex-283.)*.35,497.+5.*v)/vec2(864.,1536.)).rgb*(1.06-.30*v);
   float la=smoothstep(L-15.,L-7.,q.y)*rs(nl+1.,nl-1.,q.y)*sd*smoothstep(0.,.25,uB);col=mix(col,sk,la);
   col=mix(col,vec3(.035,.03,.035),rs(3.6,1.6,abs(q.y-nl+1.5))*sd*smoothstep(0.,.25,uB));}
  // появление: изнутри наружу, с золотой кромкой
  float n=ns(p/40.)*.12+ns(p/5.)*.10+length((p-vec2(430.5,620.))/vec2(620.,1000.))*.68;
  float k=clamp((uM-.66)/.34,0.,1.)*1.45;float a=smoothstep(n,n+.3,k);
  float rim=a*(1.-a)*4.*(1.-step(1.,uM));col+=vec3(.95,.72,.28)*rim*.5*dot(col,vec3(.6));
  if(uMask>0.){float r=length((p-vec2(430.5,560.))/vec2(1.,1.12));a*=rs(uMask,uMask*.72,r);}
  gl_FragColor=vec4(col*a,a);}`);
 var pp=prog(U+RS+CL+`attribute vec2 aT;attribute vec3 aC;attribute vec4 aR;attribute vec3 aS;uniform float uRad,uPx;uniform vec2 uC;varying vec4 c;
 void main(){float k=clamp(uM*2.1-aR.x*.5,0.,1.);k=k*k*(3.-2.*k);
  float w=.25*uT+uAmp*.2;vec3 v=vec3(aS.x*cos(w)+aS.z*sin(w),aS.y,-aS.x*sin(w)+aS.z*cos(w));
  float n=sin(dot(aS,vec3(2.1,3.3,1.7))*2.+uT*1.3)*sin(dot(aS,vec3(-2.6,1.2,2.9))*1.6+uT*.9);
  float R=uRad*(1.+n*(.035+uAmp*.1));vec2 s=uC+v.xy*R/(1.-v.z*.16);
  vec2 d=vec2(aR.y*1100.-118.,aR.z*1700.-82.)+vec2(sin(uT*.5+aR.x*40.),cos(uT*.4+aR.w*40.)-uT*.6*aR.w)*22.;
  vec2 o=mix(s,d,uSrc);vec2 m=mix(o,aT,k);vec2 dr=aT-o;float sw=sin(3.14159*k);
  m+=vec2(-dr.y,dr.x)*sw*(aR.w-.5)*.55+vec2(sin(aR.y*50.+uT*2.),cos(aR.z*50.+uT*2.))*sw*34.;
  float z=(v.z+1.)*.5;float as=mix(step(aR.y,.42)*(.10+z*.75),step(aR.w,.018)*(.35+.35*sin(uT*2.+aR.x*60.)),uSrc);
  float edge=smoothstep(330.,470.,length((aT-vec2(430.5,600.))*vec2(1.,.72)));
  float fo=1.-smoothstep(.76,.98,uM)*(1.-edge*.28*step(aR.w,.3));
  vec3 cs=mix(mix(vec3(.31,.72,.69),vec3(.72,.97,.93),z),vec3(.95,.76,.32),step(.72,aR.z)*(.4+.6*uAmp)+uSrc*.7);
  c=vec4(mix(cs,aC*1.15+.04,k),mix(as,.85,k)*fo);
  if(uMask>0.){float r=length((m-vec2(430.5,560.))/vec2(1.,1.12));c.a*=rs(uMask*1.05,uMask*.75,r);}
  gl_PointSize=uPx*(mix(1.+z*1.3,1.5,k)*(.7+aR.x*.7)+uSrc*(1.-k)*aR.x*3.);gl_Position=vec4(cl(m),0.,1.);}`,
 'precision mediump float;'+RS+'varying vec4 c;void main(){float r=length(gl_PointCoord-.5)*2.;float a=c.a*rs(1.,.25,r);gl_FragColor=vec4(c.rgb*a,0.);}');
 var lp=prog(U+CL+'attribute vec3 a;varying float c;void main(){c=a.z;gl_Position=vec4(cl(a.xy),0.,1.);}','precision mediump float;varying float c;uniform float uA;void main(){gl_FragColor=vec4(vec3(.31,.72,.69)*c*uA,0.);}');
 // частицы: выбираем точки по яркости картинки
 var c2=document.createElement('canvas');c2.width=432;c2.height=768;var x2=c2.getContext('2d');x2.drawImage(img,0,0,432,768);var D=x2.getImageData(0,0,432,768).data;
 var sd=7;function rnd(){sd=(sd*16807)%2147483647;return sd/2147483647}
 var buf=new Float32Array(N*12),i=0;while(i<N){var x=rnd()*432,y=rnd()*768,j=((y|0)*432+(x|0))*4,l=(D[j]*.5+D[j+1]*.4+D[j+2]*.1)/255;if(rnd()>l*1.25+.015)continue;
  var u=1-2*(i+.5)/N,r=Math.sqrt(1-u*u),g=2.399963*i;buf.set([x*2,y*2,D[j]/255,D[j+1]/255,D[j+2]/255,rnd(),rnd(),rnd(),rnd(),Math.cos(g)*r,u,Math.sin(g)*r],i*12);i++}
 var pb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.bufferData(gl.ARRAY_BUFFER,buf,gl.STATIC_DRAW);
 var qb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,864,0,0,1536,864,1536]),gl.STATIC_DRAW);
 // сетка шара, как сейчас на сайте
 var P=[],E=[],seen={},M=240;for(i=0;i<M;i++){var yy=1-i/(M-1)*2,rr=Math.sqrt(1-yy*yy),th=2.399963*i;P.push([Math.cos(th)*rr,yy,Math.sin(th)*rr])}
 for(i=0;i<M;i++){var d=[];for(var k=0;k<M;k++)if(k!==i){var a=P[i],b=P[k];d.push([Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),k])}d.sort(function(p,q){return p[0]-q[0]});for(k=0;k<5;k++){var z=d[k][1],ky=Math.min(i,z)+'_'+Math.max(i,z);if(!seen[ky]){seen[ky]=1;E.push([i,z])}}}
 var lb=gl.createBuffer(),la=new Float32Array(E.length*18);
 gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);var tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);var tc=document.createElement('canvas');tc.width=1024;tc.height=2048;tc.getContext('2d').drawImage(img,0,0,1024,2048);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,tc);gl.generateMipmap(gl.TEXTURE_2D);[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(function(p){gl.texParameteri(gl.TEXTURE_2D,p[0],p[1])});
 gl.enable(gl.BLEND);
 this.draw=function(s){ // m,src,t,o,w,b,sway,amp,scale,ox,oy,mask,cx,cy,rad,noFace
  var W=cv.width,Hh=cv.height;gl.viewport(0,0,W,Hh);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  function un(p){gl.useProgram(p);function f(n,v){gl.uniform1f(gl.getUniformLocation(p,n),v||0)}
   gl.uniform2f(gl.getUniformLocation(p,'uRes'),W,Hh);gl.uniform2f(gl.getUniformLocation(p,'uOff'),s.ox||0,s.oy||0);f('uS',s.scale);f('uM',s.m);f('uT',s.t);f('uSrc',s.src);f('uMask',s.mask);f('uAmp',s.amp);f('uSway',s.sway);return f}
  function at(p,n,c,st,of){var l=gl.getAttribLocation(p,n);if(l<0)return;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,gl.FLOAT,false,st*4,of*4)}
  for(var q=0;q<8;q++)gl.disableVertexAttribArray(q);
  if(s.m>.66){var f=un(fp);f('uO',s.o);f('uW',s.w);f('uB',s.b);gl.bindBuffer(gl.ARRAY_BUFFER,qb);at(fp,'a',2,2,0);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  for(q=0;q<8;q++)gl.disableVertexAttribArray(q);gl.blendFunc(gl.ONE,gl.ONE);
  var cx=s.cx||430.5,cy=s.cy||600,R=s.rad||300,la_=(1-Math.min(1,s.m*3.2))*(1-(s.src||0));
  if(la_>0){var w=.25*s.t+(s.amp||0)*.2,co=Math.cos(w),si=Math.sin(w),T=P.map(function(p){var x=p[0]*co+p[2]*si,z=-p[0]*si+p[2]*co,n=Math.sin((p[0]*2.1+p[1]*3.3+p[2]*1.7)*2+s.t*1.3)*Math.sin((-p[0]*2.6+p[1]*1.2+p[2]*2.9)*1.6+s.t*.9),r=R*(1+n*(.035+(s.amp||0)*.1))/(1-z*.16);return[cx+x*r,cy+p[1]*r,(z+1)/2]});
   var th2=(s.line||1.1)/s.scale;E.forEach(function(e,i){var a=T[e[0]],b=T[e[1]],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*th2,ny=dx/l*th2,A=.05+a[2]*.5,B=.05+b[2]*.5;la.set([a[0]+nx,a[1]+ny,A,a[0]-nx,a[1]-ny,A,b[0]+nx,b[1]+ny,B,b[0]+nx,b[1]+ny,B,a[0]-nx,a[1]-ny,A,b[0]-nx,b[1]-ny,B],i*18)});
   f=un(lp);f('uA',la_);gl.bindBuffer(gl.ARRAY_BUFFER,lb);gl.bufferData(gl.ARRAY_BUFFER,la,gl.DYNAMIC_DRAW);at(lp,'a',3,3,0);gl.drawArrays(gl.TRIANGLES,0,E.length*6);gl.disableVertexAttribArray(gl.getAttribLocation(lp,'a'))}
  f=un(pp);f('uRad',R);f('uPx',s.px||1.6);gl.uniform2f(gl.getUniformLocation(pp,'uC'),cx,cy);gl.bindBuffer(gl.ARRAY_BUFFER,pb);at(pp,'aT',2,12,0);at(pp,'aC',3,12,2);at(pp,'aR',4,12,5);at(pp,'aS',3,12,9);gl.drawArrays(gl.POINTS,0,N);
 }
}


 var stage=document.getElementById('orbStage'),orb=document.getElementById('orb');if(!stage||!orb)return;
 var card=stage.closest('.chat-card'),log=document.getElementById('chatBody'),reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 // el: что показываем поверх шара. G: живое лицо (WebGL); если его нет, el = обычная картинка
 var im=null,el=null,G=null,loading=false,tries=0,voice=0,need=0,m=0,vis=0,hold=0,t=0,last=0,run=false,blink=2,o=0,w=0,amp=0,stickTill=0,tb=null,fb=null,chatted=false,DP=Math.min(window.devicePixelRatio||1,2);
 function say(x){try{if(window.malikaReport)window.malikaReport('face: '+x);}catch(e){}}
 function wanted(){return voice||need>0;}
 function load(){if(el||loading)return;loading=true;im=new Image();
  im.onload=function(){loading=false;build();if(wanted())start();};
  im.onerror=function(){loading=false;if(++tries<4)setTimeout(load,1500*tries);else say('image failed');};
  im.src='/malika-face.webp?v=2'+(tries?'&r='+tries:'');}
 function build(){var cv=document.createElement('canvas');cv.width=cv.height=Math.round(200*DP);
  try{G=new MalikaGL(cv,im,innerWidth<700?11000:16000);paint(1,0);
   // проверяем, что лицо действительно нарисовалось: видеокарты телефонов бывают капризны
   var gl=cv.getContext('webgl'),px=new Uint8Array(4),c=cv.width;gl.readPixels(c>>1,Math.round(c*.5),1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
   if(gl.getError()||px[3]<200||px[0]<40)throw 'empty picture '+[].join.call(px);
   cv.addEventListener('webglcontextlost',function(){say('context lost');if(G)picture();});put(cv);
  }catch(e){say('webgl '+(e&&e.message||e));picture();}}
 function picture(){G=null;var d=document.createElement('div'),i=im.cloneNode();i.alt='';d.className='orb-pic';d.appendChild(i);put(d);}
 function put(x){if(el)el.remove();el=x;el.classList.add('orb-face');el.setAttribute('aria-hidden','true');el.style.opacity=G?vis:0;stage.appendChild(el);}
 function start(){if(!el){load();return;}
  if(!card.classList.contains('face')){stickTill=chatted&&log.scrollHeight-log.scrollTop-log.clientHeight<40?performance.now()+600:0;card.classList.add('face');}
  if(!run){run=true;last=performance.now();requestAnimationFrame(loop);}}
 // рот по живому звуку: громкость открывает, низкие гласные округляют
 function lips(dt){var an=window.malikaAudio&&window.malikaAudio(),O=0,Wd=0;
  if(an){if(!tb){tb=new Uint8Array(an.fftSize);fb=new Uint8Array(an.frequencyBinCount);}
   an.getByteTimeDomainData(tb);an.getByteFrequencyData(fb);var s=0,i,v,E=0,C=0,hi=0,all=1e-6,hz=an.context.sampleRate/an.fftSize;
   for(i=0;i<tb.length;i++){v=(tb[i]-128)/128;s+=v*v;}
   for(i=1;i<fb.length;i++){if(!fb[i])continue;v=Math.pow(10,(fb[i]/255*70-100)/10);var f=i*hz;all+=v;if(f>4000)hi+=v;else if(f>250){E+=v;C+=v*f;}}
   var db=20*Math.log10(Math.sqrt(s/tb.length)+1e-6);O=Math.pow(Math.min(1,Math.max(0,(db+36)/22)),1.3)*(1-.7*Math.min(1,hi/all*3))*.82;
   Wd=E?Math.min(1,Math.max(0,(1100-C/E)/800)):0;}
  o+=(O-o)*(1-Math.exp(-dt*28));w+=(Wd-w)*(1-Math.exp(-dt*14));return an;}
 function paint(e,a){var W=Math.round(200*DP),k=W/740;
  G.draw({m:e,src:0,t:t,o:o*a,w:w,b:a?blinkNow():0,sway:reduce?0:Math.sin(t*1.15)*.75,amp:amp,scale:k,ox:W/2-430.5*k,oy:W/2-(592-2*(1-e))*k,px:Math.max(1,W/330),line:.45*DP,mask:368,cy:590,rad:262});}
 function blinkNow(){var b=blink<0&&!reduce?1-Math.abs(blink+.11)/.11:0;return b*b*(3-2*b);}
 function loop(n){if(!run)return;var d=Math.min(.05,Math.max(0,(n-last)/1000));last=n;t+=d;
  if(n<stickTill)log.scrollTop=log.scrollHeight;
  lips(d);
  if(need>0&&!voice&&m>=1)need-=d;
  if(wanted())hold=.45;else if(hold>0)hold-=d;
  var g=wanted()||hold>0?1:0;
  if(g)vis=Math.min(1,vis+d/.25);
  if(!g||vis>.6)m+=Math.sign(g-m)*Math.min(Math.abs(g-m),d/(reduce?.3:1.15));
  if(!g&&m<=0){card.classList.remove('face');vis=Math.max(0,vis-d/.3);}
  amp+=((g&&m<.5?.6:0)-amp)*d*4;
  blink-=d;if(blink<-.22)blink=2.4+Math.random()*2.6;
  var e=m*m*(3-2*m);
  if(G){paint(e,Math.min(1,Math.max(0,(e-.85)/.15)));el.style.opacity=vis;orb.style.opacity=1-vis;}
  else{el.style.opacity=e;orb.style.opacity=1-e;}
  // останавливаемся только когда лицо убрано: время первого кадра бывает раньше старта, и vis ещё 0
  if(!g&&vis<=0){run=false;el.style.opacity=0;orb.style.opacity='';return;}
  requestAnimationFrame(loop);}
 // состояние из index.html: listen | think | speak
 window.malikaFace=function(k){var was=voice;voice=k==='speak'?2:k==='think'?1:0;
  if(voice){start();return;}
  if(was===2)need=m<.5?2.5:0;}; // замолчала: обратно в шар; если лицо не успело загрузиться, всё же показать
 // новый ответ: лицо видно, даже если голос выключен или не пришёл
 window.malikaFace.answer=function(text){chatted=true;need=Math.min(9,Math.max(3.5,String(text).length/22));start();};
 // картинку готовим заранее, а когда чат впервые на экране, Малика здоровается
 if(window.IntersectionObserver){
  var near=new IntersectionObserver(function(x){if(x.some(function(i){return i.isIntersecting;})){near.disconnect();load();}},{rootMargin:'900px 0px'});near.observe(stage);
  var hi=new IntersectionObserver(function(x){if(!x.some(function(i){return i.intersectionRatio>=.7;}))return;hi.disconnect();if(chatted)return;need=4.5;start();},{threshold:[.7]});hi.observe(stage);
 }else load();
 ['pointerdown','focusin'].forEach(function(ev){card.addEventListener(ev,load,{passive:true});});
})();
