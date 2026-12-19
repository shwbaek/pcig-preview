(function researchStory() {
  const map = document.querySelector('.research-overview');
  const toggle = document.querySelector('.preview-toggle');
  const viewer = document.querySelector('.video-viewer');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const { PI, cos, sin, sqrt, min, max, abs, hypot, exp } = Math;
  const tau = 2 * PI;
  const ink = '#253f52', blue = '#117991', teal = '#008c93', amber = '#ef9c2b', red = '#b6094b';
  const glass = ['#edfafd', '#81c5d9', '#f7ffff', '#619db4'];
  const colors = ['#7745b9', '#385bc4', '#008fa5', '#64a534', '#f2ac17', '#d94542'];
  const range = (n, fn) => Array.from({length:n}, (_, i) => fn(i));
  const at = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
  const clamp = v => max(0, min(1, v));
  let ctx;
  function path(points, color, width = 1.6, fill) {
    ctx.beginPath();
    for (const [x,y] of points) ctx.lineTo(x,y);
    if (fill) { ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
    if (color) { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke(); }
  }
  function oval(x,y,rx,ry,fill,color,width=1) {
    ctx.beginPath();
    ctx.ellipse(x,y,rx,ry,0,0,tau);
    if (fill) { ctx.fillStyle=fill; ctx.fill(); }
    if (color) { ctx.strokeStyle=color; ctx.lineWidth=width; ctx.stroke(); }
  }
  function gradient(x1,y1,x2,y2,stops) {
    const g = ctx.createLinearGradient(x1,y1,x2,y2);
    stops.forEach((c,i) => g.addColorStop(i/(stops.length-1), c));
    return g;
  }
  function glow(x,y,r,c) {
    const g = ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,c);
    g.addColorStop(1,c+'00');
    oval(x,y,r,r,g);
  }
  function shadow(x,y,w,h=0.14) {
    ctx.save();
    ctx.translate(x,y); ctx.scale(1,h);
    glow(0,0,w,'#71838c');
    ctx.restore();
  }
  function spark(p,c,r=3) {
    glow(...p,3.5*r,c);
    oval(...p,r,r,'#fff',c,1.35);
  }
  function arrow(p,q,c,width=1.6,size=5) {
    path([p,q],c,width);
    const a=Math.atan2(q[1]-p[1],q[0]-p[0]);
    const wing=b=>[q[0]-size*cos(a+b),q[1]-size*sin(a+b)];
    path([wing(-0.6),q,wing(0.6)],c,width);
  }
  function canvas(w,h) {
    const el = document.createElement('canvas');
    el.width=w; el.height=h;
    return el;
  }
  // One scene for the renderer, the design preview, the sensor stack and
  // the reconstruction. Cache the geometric terms and update lighting only.
  function createScene() {
    const w=440, h=320;
    const layers = range(3, () => canvas(w,h));
    const buffers = layers.map(el=>el.getContext('2d').createImageData(w,h));
    const [shaded, normalMap, reflectance] = buffers.map(b=>b.data);
    const pixels=[];
    const materials = [[22,143,151],[203,104,51],[224,223,209]];
    // Orthographic view. The ring is inclined relative to the image plane.
    const axis = [-0.53,-0.33,sqrt(1-0.53**2-0.33**2)];
    function ring(x,y) {
      if (x*x+y*y>66*66) return;
      let z=69;
      for (let k=0;k<40 && z>-66;k++) {
        const d=x*axis[0]+y*axis[1]+z*axis[2];
        const radial=sqrt(max(0,x*x+y*y+z*z-d*d));
        const delta=sqrt((radial-46)**2+d*d)-19;
        if (delta<0.04) {
          return [x,y,z].map((v,i)=>(v-46*(v-d*axis[i])/radial)/19);
        }
        z-=delta;
      }
    }
    function sphere(x,y,r) {
      const q=1-(x*x+y*y)/(r*r);
      if (q>=0) return [x/r,y/r,sqrt(q)];
    }
    for (let j=0;j<h;j++) for (let i=0;i<w;i++) {
      const x=i/2, y=j/2, off=(j*w+i)*4;
      let m=1, n=sphere(x-156,y-104,45);
      if (!n) { m=2; n=sphere(x-46,y-126,24); }
      if (!n) { m=0; n=ring(x-82,y-76); }
      if (!n) continue;
      const [nx,ny,nz]=n, [r,g,b]=materials[m];
      const rx=2*nx*nz, ry=2*ny*nz, rz=2*nz*nz-1;
      const rim=(1-nz)**3;
      const softbox=clamp((0.22-abs(rx+0.55))*17)*clamp((0.37-abs(ry+0.43))*16)*clamp(rz*5);
      const strip=clamp((0.09-abs(rx-0.78))*22)*clamp((0.48-abs(ry))*15)*clamp(rz*5);
      const studio=(m===1?0.34:0.12)*(1-ry)+0.16*rim;
      const ambient=0.29+studio+0.14*ny;
      const occlusion=1-0.54*clamp((y-125)/26);
      const glint=(softbox*99+strip*113+rim*72)*(m===1?1:m===0?0.62:0.1);
      pixels.push({off, nx,ny,nz, r,g,b, ambient,glint,occlusion, matte:m===2, metal:m===1});
      shaded[off+3]=255;
      normalMap.set([125+126*nx,125-126*ny,133+122*nz,255],off);
      reflectance.set([r,g,b,255],off);
    }
    layers.slice(1).forEach((el,i)=>el.getContext('2d').putImageData(buffers[i+1],0,0));
    function render(s, ly=-0.83, lz=0.59) {
      const lx=-0.55+0.44*s;
      const il=1/sqrt(lx*lx+ly*ly+lz*lz);
      const ih=1/sqrt(lx*lx+ly*ly+(lz+1/il)**2);
      for (const p of pixels) {
        const dot=p.nx*lx+p.ny*ly+p.nz*lz;
        const half=clamp((dot+p.nz/il)*ih);
        const h4=half*half*half*half, h16=h4*h4*h4*h4, h64=h16*h16*h16*h16;
        const diffuse=max(0,dot*il);
        const level=p.occlusion*(p.ambient+(p.metal?0.51:0.78)*diffuse);
        const spec=p.glint+(p.matte?10*h16:p.metal?176*h64*h64:125*h64);
        const k=p.off;
        shaded[k]=p.r*level+spec;
        shaded[k+1]=p.g*level+spec*(p.metal?0.83:1);
        shaded[k+2]=p.b*level+spec*(p.metal?0.6:1);
      }
      layers[0].getContext('2d').putImageData(buffers[0],0,0);
    }
    // Render two further exposures with distinct source directions and
    // a relit view. Only radiance images go to the camera illustration.
    for (const light of [[3, -0.15, 0.32], [-1.3, 0.45, 0.24], [2.7, -0.7, 0.5]]) {
      render(...light);
      const image=canvas(w,h);
      image.getContext('2d').drawImage(layers[0],0,0);
      layers.push(image);
    }
    return {layers,render};
  }

  const scene=createScene();
  const camera=map.querySelector('[href="#systems"] img');
  function ground() {
    shadow(105,142,103,0.16);
    shadow(155,149,54);
    shadow(47,150,33);
    shadow(67,133,43);
  }
  function simulation(t) {
    const s=sin(t*tau/8);
    ctx.save();
    ctx.translate(12,29); ctx.scale(1.13,1.13);
    ground();
    ctx.drawImage(scene.layers[0],0,0,220,160);
    ctx.restore();

    // Light arrives at the copper surface. Its reflectance lobe follows
    // the mirror direction as the source moves.
    const source=[86+72*s,16], p=[188,96];
    const angle=Math.atan2(p[0]-source[0],p[1]-source[1]);
    const endpoint=(a,r)=>[p[0]+r*sin(a),p[1]-r*cos(a)];
    const out=endpoint(angle,84);
    const lobe=range(81,i=>{
      const a=(i/80-0.5)*PI;
      return endpoint(a,14*cos(a)+55*max(0,cos(a-angle))**22);
    });
    path([p,...lobe], '#bb591f',1.15,gradient(...p,...out,['#f5a94790','#f7b04024']));
    ctx.setLineDash([3,4]);
    path([p,endpoint(0,75)],ink,1.05);
    ctx.setLineDash([]);
    arrow(source,p,'#c67217',1.8,6);
    arrow(p,out,'#cf7423',1.8,6);
    for (let i=-1;i<=1;i+=2) {
      const c=i===-1?blue:'#bc4156';
      path([[source[0]+i*5,source[1]],p,endpoint(angle+i*0.08,82)],c+'af',1.3);
    }
    const v=(t/2.8)%1;
    spark(v<0.52 ? at(source,p,v/0.52) : at(p,out,(v-0.52)/0.48),amber,3.4);
    glow(...source,17,'#ffc541');
    oval(...source,6.5,6.5,'#fff5a5','#db8414',1.4);
    for (let i=0;i<8;i++) {
      const a=i*tau/8;
      path([[source[0]+9*cos(a),source[1]+9*sin(a)],[source[0]+13*cos(a),source[1]+13*sin(a)]],'#cd7b18',1.35);
    }
  }
  // The same wavelength-dependent paths run through both optical sketches.
  function lens(x,y,rx,ry) {
    const outline = range(65,i=>{
      const a=tau*i/64;
      return [x+rx*cos(a),y+ry*sin(a)];
    });
    path(outline,'#34657c',1.5,gradient(x-rx,y,x+rx,y,glass));
    path(range(25,i=>[x+rx*0.66*cos(1.5+i/8),y+0.90*ry*sin(1.5+i/8)]),'#ffffffda',2.4);
  }
  function design(t) {
    // A design iteration changes the lens, the rendered preview and
    // the error fed back to the next iteration.
    const u=(t/7.5+0.09)%1;
    const progress=clamp(u*1.28);
    const loss=(0.07+0.93*exp(-progress*4.5))*(1-0.18*sin(progress*19));
    const f=132+42*loss;
    const width=10+7*(1-loss);
    shadow(64,134,51);
    lens(40,78,width,49);
    lens(82,78,7+4*loss,42);
    for (let i=0;i<5;i++) {
      const y=(i-2)*17;
      const dest=[132,78+y*(f-132)/(f-82)];
      const color=colors[5-i];
      path([[5,78+y],[40,78+y],[82,78+y*0.8],dest],color,1.6);
      const v=(t*0.33+i*0.04)%1;
      if (v>0.62) oval(...at([82,78+y*0.8],dest,(v-0.62)/0.38),2,2,color);
    }
    path([[131,44],[131,112]],ink,2.5);
    glow(132,78,6+13*loss,amber);
    path([[145,36],[267,36],[267,125],[145,125]],ink,1.6,'#edf3f6');
    ctx.save();
    ctx.filter='blur('+(9*loss).toFixed(1)+'px)';
    ctx.drawImage(scene.layers[0],151,38,112,82);
    ctx.restore();
    path([[145,125],[267,125],[267,137],[145,137]],ink,1.1,'#3a5366');
    oval(259,131,2,2,'#64dcc3');
    // Return path and loss curve.
    path([[212,138],[212,187],[69,187]],teal,1.8);
    arrow([69,187],[69,147],teal,1.8,6);
    const curve=range(101,i=>[86+i*1.02,178-29*exp(-4.5*i/100)*(1-0.18*sin(0.19*i))]);
    path(curve,'#a3bbc5',1.5);
    path(curve.slice(0,2+Math.floor(progress*99)),red,2.5);
    spark(curve[Math.floor(progress*100)],red,3);
  }
  function optics(t) {
    ctx.save();ctx.translate(6,14);ctx.scale(1.1,1.1);
    const project=(u,v,h=0)=>[90+u*59-h,45-u*32+v*117-h*0.21];
    const A=project(0,0),B=project(1,0),C=project(1,1),D=project(0,1);
    const edge=p=>[p[0]+7,p[1]+3.5];
    shadow(117,165,75);
    // A patterned metasurface redirects incident light into a dot array.
    const lattice=(i,j)=>[174+i*14+j*2,52+j*18-i*6];
    path([lattice(-0.5,-0.5),lattice(4.5,-0.5),lattice(4.5,5.5),lattice(-0.5,5.5)],'#94b8c5',1.1,'#d2e6ea44');
    for (let j=0;j<6;j++) for (let i=0;i<5;i++) {
      const p=lattice(i,j);
      const c=colors[(i+j)%colors.length];
      const u=(t*0.42+0.1*j)%1;
      if (i===4 || (i===0 && j%2===1)) {
        path([[108,90],p],c+'8c',1.1);
        oval(...at([108,90],p,u),2,2,c);
      }
      const r=2.3+1.1*sin(u*tau);
      oval(...p,r,r,'#fff',c,1.5);
    }
    path([B,edge(B),edge(C),C],ink,1.5,'#779cae');
    path([C,edge(C),edge(D),D],ink,1.5,'#54798e');
    path([A,B,C,D],ink,1.6,gradient(84,70,146,88,['#d7edf1','#e4f8fc','#70abbd']));
    // Each anisotropic nanofin is oriented in the plane of the surface.
    for (let row = 0; row < 8; row++) {
      for (let col = 4; col >= 0; col--) {
        const a = (row * 0.33 + col * 0.16) * PI;
        const centerU = (col + 0.5) / 5, centerV = (row + 0.5) / 8;
        const corner = (x, y, h) => project(
          centerU + (x * cos(a) - y * sin(a)) / 59,
          centerV + (x * sin(a) + y * cos(a)) / 109, h);
        const face = h => [corner(-4.7,-2.4,h), corner(4.7,-2.4,h), corner(4.7,2.4,h), corner(-4.7,2.4,h)];
        const back = face(0), top = face(10);
        const hue = 192 + 22 * sin(a);
        for (let k = 0; k < 4; k++) {
          const j = (k + 1) % 4;
          if (top[k][1] - top[j][1] > (top[k][0] - top[j][0]) * 0.21) continue;
          path([back[k], back[j], top[j], top[k]], ink, 0.65, 'hsl(' + hue + ' 46% 34%)');
        }
        path(top, ink, 0.85, 'hsl(' + hue + ' 65% 72%)');
      }
    }
    lens(29,91,11,46);
    for (let i=-2;i<=2;i++) {
      const y=91+i*15;
      const end=[83,91+i*8];
      const c=colors[i+3];
      path([[0,y],[29,y],end],c,1.65);
      const u=(t*0.48+0.02*i)%1;
      oval(...at([29,y],end,u),2.3,2.3,c);
    }
    ctx.restore();
  }
  function systems(t) {
    shadow(91,172,76);
    if (camera.naturalWidth) ctx.drawImage(camera,0,23,165,143);
    const sweep=(t*0.26)%1;
    for (let j=0;j<3;j++) {
      const x=164+6*j, y=7+66*j;
      const c=[blue,'#725297','#ba4a58'][j];
      path([[138,101],[x-10,y+29],[x,y+29]],c+'bb',1.6);
      spark(at([138,101],[x,y+29],(sweep*2)%1),c,2.4);
      ctx.save();
      ctx.translate(x,y);
      ctx.transform(1,-0.07,0,1,0,0);
      path([[0,0],[88,0],[88,61],[0,61]],ink,1.2,'#122637');
      ctx.drawImage(scene.layers[[0,3,4][j]],5,2,78,56);
      const row=(sweep+j*0.1)%1;
      ctx.fillStyle='#101c3770';
      ctx.fillRect(1,60*row,86,60*(1-row));
      path([[1,60*row],[87,60*row]],'#a5f6ff',1.8);
      ctx.restore();
    }
  }
  function solvers(t) {
    // The sweep exposes recovered shape, surface color and relit appearance.
    const p=(t/9+0.08)%1;
    const views=[1,2,5];
    const step=Math.floor(p*3), layer=views[step], next=views[(step+1)%3];
    const sweep=clamp((p*3-step-0.26)/0.69);
    ctx.save();
    ctx.translate(21,-8);ctx.scale(1.04,1.04);
    ground();
    ctx.drawImage(scene.layers[layer],0,0,220,160);
    const edge=220*(0.5-0.5*cos(PI*sweep));
    ctx.save();
    ctx.beginPath();ctx.rect(0,0,edge,160);ctx.clip();
    ctx.drawImage(scene.layers[next],0,0,220,160);
    ctx.restore();
    if(edge>15 && edge<205) {
      path([[edge,12],[edge,151]],'#ffffffdd',4);
      path([[edge,12],[edge,151]],blue,1.5);
      oval(edge,12,3,3,blue);
    }
    ctx.restore();
    views.forEach((index,i)=>{
      const x=23+i*87;
      ctx.drawImage(scene.layers[index],x,149,52,38);
      const active=(sweep>0.5?next:layer)===index;
      ctx.fillStyle=active?red:ink;
      ctx.font='600 13px Manrope, sans-serif';
      ctx.textAlign='center';
      ctx.fillText(['Normals','Reflectance','Relit'][i],x+26,201);
    });
  }
  // A transverse field and two delayed pulses describe the shared light
  // model above the whole diagram, independently of the five stages.
  function wave(t) {
    const a=t*tau*0.29;
    const angle=PI*0.27+0.4*sin(a*0.41);
    const dir=v=>[32+v*cos(angle),38-v*sin(angle)];
    oval(32,38,28,28,'#d3e5e938','#92aeb8',1.15);
    path([[4,38],[299,38]],'#a1b4bb',1.15);
    path([[32,10],[32,66]],'#bad0d7',1);
    path([dir(-24),dir(24)],blue,2.55);
    oval(...dir(22*sin(a)),3.8,3.8,'#fff',blue,1.9);
    for(let j=0;j<6;j++) {
      const pts=range(151,i=>{
        const u=i/150;
        const gain=sin(PI*u)**1.2;
        const phase=tau*(u-0.5)*(3.35+0.22*j)-a+j*0.58;
        return [63+237*u+gain*6*cos(phase),38+gain*30*sin(phase)];
      });
      for(let i=3;i<150;i+=4) path([[63+1.58*i,38],pts[i]],colors[j]+'38',1.3);
      path(pts,colors[j]+'e0',1.85);
    }
  }
  function transient(t) {
    const time=202+24*sin(t*0.65);
    path([[0,45],[298,45]],'#90a3a7',1.2);
    for (const [pos,amp,spread,c] of [[50,26,20,'#de8213'],[time,18,30,blue]]) {
      const env=x=>amp*exp(-(((x-pos)/spread)**2));
      const curve=range(301,i=>[i,45-env(i)]);
      ctx.setLineDash([3,3]);
      path(curve,c+'c0',1.2);
      ctx.setLineDash([]);
      path(range(591,i=>[i/2,45-env(i/2)*cos((i/2-pos)*0.43-t*2.15)]),c,2);
    }
    const center=(50+time)/2;
    arrow([center-15,14],[50,14],ink,1.3,4);
    arrow([center+15,14],[time,14],ink,1.3,4);
    ctx.fillStyle=ink; ctx.font='600 14px Arial, sans-serif'; ctx.textAlign='center';
    ctx.fillText('Δt',center,18);
  }

  const sketches=[simulation,design,optics,systems,solvers];
  const diagrams=[...map.querySelectorAll('.sketch canvas')].map(el=>el.getContext('2d'));
  const signals=[...map.querySelectorAll('.signal canvas')].map(el=>el.getContext('2d'));
  if ([...diagrams,...signals].some(c=>!c)) return;
  function draw(t) {
    scene.render(sin(t*tau/8));
    for(const [index,c] of diagrams.entries()) {
      ctx=c;
      ctx.setTransform(2,0,0,2,0,0);
      ctx.lineJoin=ctx.lineCap='round';
      ctx.clearRect(0,0,272,210);
      sketches[index](t);
    }
    signals.forEach((c,i)=>{
      ctx=c;
      ctx.setTransform(2,0,0,2,0,0);
      ctx.clearRect(0,0,300,76);
      if(i===0) wave(t);
      else transient(t);
    });
  }
  let enabled=!reduced.matches;
  let visible=false;
  let elapsed=1.3,previous=0,frame;
  function loop(now) {
    if (now-previous>=1000/24) {
      elapsed+=min(now-previous,90)/1000;
      draw(elapsed);
      previous=now;
    }
    frame=requestAnimationFrame(loop);
  }
  function update() {
    cancelAnimationFrame(frame);
    toggle.textContent=enabled?'Pause animation':'Play animation';
    toggle.classList.toggle('paused',!enabled);
    if(enabled && visible && !document.hidden && !viewer.open) {
      previous=performance.now();
      frame=requestAnimationFrame(loop);
    }
  }
  draw(elapsed);
  if(!camera.complete) camera.addEventListener('load',()=>draw(elapsed),{once:true});
  map.classList.add('illustrated');
  toggle.hidden=false;
  toggle.addEventListener('click',()=>{ enabled=!enabled; update(); });
  reduced.addEventListener('change',()=>{ enabled=!reduced.matches; update(); });
  document.addEventListener('visibilitychange',update);
  viewer.addEventListener('toggle',update);
  new IntersectionObserver(entries=>{
    visible=entries[entries.length-1].isIntersecting;
    document.body.classList.toggle('viewing-diagram',visible);
    update();
  }).observe(map);
})();
