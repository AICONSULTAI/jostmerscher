// Project a canopy onto the sunlit part of the room. All lengths are in room pixels.
// The penumbra is much wider than a pixel, so a half-size shadow map is sufficient.
// The shadows rest while the viewer is open. Pass null if the room itself is inside the viewer.
export function leafShadows(canvas,stage,reduce,viewer=document.querySelector('dialog')){
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  ctx.scale(.5,.5);
  const {sin,cos}=Math;
  const leaf=new Path2D('M0 0 Q.46 -1 1 0 Q.55 1 0 0');
  // Branch bases and tips follow the window's diagonal light.
  const branches=[
    [0,70,380,235],[60,60,575,360],[5,175,280,318],
    [0,245,445,447],[80,325,590,543],[0,315,375,552],
    [60,390,653,674],[0,545,345,662],[0,485,480,742],
    [235,485,545,614],[20,120,199,342],[80,500,310,782]
  ];
  // Keep the same tree when switching rooms or reloading the page.
  let seed=3819;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const twigs=[];
  for(const [x,y,endX,endY] of branches){
    const phase=random()*6.28;
    const steps=Math.ceil(Math.hypot(endX-x,endY-y)/35);
    for(let i=1;i<=steps;i++){
      const u=i/steps;
      const angle=Math.atan2(endY-y,endX-x)+(i%2?1:-1)*(.46+random()*.86);
      const length=50+random()*76;
      const leaves=Array.from({length:7},(_,j)=>({
        at:(j+1)/7,angle:(j%2?1:-1)*(.3+random()*.96),phase:random()*6.28,
        size:18+random()*26
      }));
      twigs.push({x:x+u*(endX-x),y:y+u*(endY-y),u,angle,length,phase,leaves});
    }
  }

  function draw(t){
    ctx.clearRect(0,0,canvas.width*2,canvas.height*2);
    ctx.fillStyle='#192334';
    ctx.strokeStyle=ctx.fillStyle;
    ctx.lineWidth=2;
    for(const twig of twigs){
      const {x,y,u,length,angle,phase}=twig;
      // Gusts travel left to right. Flexible tips trail the stiffer base.
      const wave=t-x*.0024-y*.0009;
      const gust=.65+.23*sin(wave*1.17)+.18*sin(wave*2.39+phase);
      const sway=gust*(sin(wave*2.43+phase*.28)+.38*sin(wave*4.12+phase));
      const bx=x+u*24*sway,by=y+u*12*sin(wave*2.43+phase*.28-.65)*gust;
      const bend=angle+.20*sway+.075*sin(wave*3.86+phase);
      const dx=length*cos(bend),dy=length*sin(bend)*.72;
      ctx.beginPath();
      ctx.moveTo(bx,by);
      ctx.lineTo(bx+dx,by+dy);
      ctx.stroke();
      for(const blade of twig.leaves){
        const flutter=sin(wave*6.37+blade.phase+phase)*gust;
        const a=bend+blade.angle+.3*flutter;
        const w=blade.size,h=w*(.43+.19*sin(wave*4.95+blade.phase));
        ctx.setTransform(w*cos(a)/2,w*sin(a)/2,-h*sin(a)/2,h*cos(a)/2,
          (bx+dx*blade.at)/2,(by+dy*blade.at)/2);
        ctx.fill(leaf);
      }
      ctx.setTransform(.5,0,0,.5,0,0);
    }
  }

  let visible=false,frame=0,last=0,elapsed=0;
  function tick(now){
    if(now-last>=1000/30-1){
      elapsed+=Math.min(80,now-last)/1000;
      last=now;
      draw(elapsed);
    }
    frame=requestAnimationFrame(tick);
  }
  function update(){
    const play=visible&&!reduce.matches&&!document.hidden&&!viewer?.open;
    if(play&&!frame){
      last=performance.now();
      draw(elapsed);
      frame=requestAnimationFrame(tick);
    }else if(!play&&frame){
      cancelAnimationFrame(frame);
      frame=0;
    }
  }
  // The fixed header still covers the last strip of the room at the gallery anchor.
  new IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=.25;
    update();
  },{threshold:.25}).observe(stage);
  if(viewer)new MutationObserver(update).observe(viewer,{attributes:true,attributeFilter:['open']});
  reduce.addEventListener('change',update);
  document.addEventListener('visibilitychange',update);
}
