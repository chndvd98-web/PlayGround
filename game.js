const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
let W,H,game=false,mode='solo',last=0,mouse={x:0,y:0},keys={},kills=0,alive=24,storm=90,shootCd=0;
const player={x:500,y:500,a:0,hp:100,radarX:500,radarY:500};
let bots=[],loot=[],bullets=[];
function resize(){W=canvas.width=innerWidth*devicePixelRatio;H=canvas.height=innerHeight*devicePixelRatio;canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px'}addEventListener('resize',resize);resize();
const world=1200,scale=1;
function rand(a,b){return a+Math.random*(b-a)}
function reset(){bots=[];loot=[];bullets=[];player.x=600;player.y=600;player.hp=100;kills=0;alive=24;storm=90;shootCd=0;
 for(let i=0;i<23;i++){bots.push({x:rand(80,1120),y:rand(80,1120),a:rand(0,7),hp:70,cd:rand(10,120),color:['#ef665e','#55bde0','#f2b84b','#9776cf'][i%4]})}
 for(let i=0;i<25;i++)loot.push({x:rand(60,1140),y:rand(60,1140),type:i%4===0?'ammo':'med',taken:false})
 updateHUD();}
document.querySelectorAll('.mode').forEach(b=>b.onclick=()=>{document.querySelectorAll('.mode').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');mode=b.dataset.mode});
document.getElementById('play').onclick=start;document.getElementById('again').onclick=start;
function start(){document.getElementById('menu').classList.add('hidden');document.getElementById('gameOver').classList.add('hidden');document.getElementById('hud').classList.remove('hidden');reset();game=true;buildSquad();}
function buildSquad(){const n=mode==='solo'?1:mode==='duo'?2:4;let h='';for(let i=0;i<n;i++)h+=`<div class="mate"><i></i>${i?'AMICO_'+i:'TU'}</div>`;document.getElementById('squadPanel').innerHTML=h}
addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);addEventListener('mousemove',e=>mouse={x:e.clientX,y:e.clientY});addEventListener('mousedown',()=>shoot());
function shoot(){if(!game||shootCd>0)return;shootCd=.16;const a=player.a;bullets.push({x:player.x+Math.cos(a)*12,y:player.y+Math.sin(a)*12,vx:Math.cos(a)*9,vy:Math.sin(a)*9,life:60,enemy:false});updateAmmo(-1)}
let ammo=30,reserve=180;
function updateAmmo(v){ammo+=v;if(ammo<0){if(reserve>0){let n=Math.min(30-reserve,30);reserve-=30-ammo;ammo=30}else ammo=0}document.getElementById('ammo').textContent=ammo;document.getElementById('reserve').textContent=reserve}
function toast(s){let t=document.getElementById('toast');t.textContent=s;clearTimeout(t.timer);t.timer=setTimeout(()=>t.textContent='',1800)}
function updateHUD(){document.getElementById('alive').textContent=alive;document.getElementById('kills').textContent=kills;document.getElementById('hpBar').style.width=player.hp+'%';document.getElementById('hpText').textContent=Math.ceil(player.hp)}
function end(win){game=false;document.getElementById('hud').classList.add('hidden');document.getElementById('gameOver').classList.remove('hidden');document.getElementById('endTitle').textContent=win?'VITTORIA!':'ELIMINATO';document.getElementById('endStats').textContent=`${kills} eliminazioni · Posizione #${alive}`}
function loop(t){let dt=Math.min((t-last)/16.67,2)||1;last=t;if(game)update(dt);draw();requestAnimationFrame(loop)}requestAnimationFrame(loop);
function update(dt){shootCd-=.016*dt;let sp=3.3*dt,dx=(keys.d?1:0)-(keys.a?1:0),dy=(keys.s?1:0)-(keys.w?1:0);let len=Math.hypot(dx,dy)||1;player.x=Math.max(25,Math.min(world-25,player.x+dx/len*sp));player.y=Math.max(25,Math.min(world-25,player.y+dy/len*sp));
 let sx=W/devicePixelRatio/2,sy=H/devicePixelRatio/2;player.a=Math.atan2(mouse.y-sy,mouse.x-sx);
 if(shootCd<=0&&mouse.down)shoot();
 storm-=.003*dt;if(storm<0)storm=90;let sec=Math.ceil(storm);document.getElementById('zone').innerHTML='TEMPO STORM <b>00:'+String(sec).padStart(2,'0')+'</b>';
 for(let b of bots){b.a+= (Math.random-.5)*.08*dt;let d=Math.hypot(player.x-b.x,player.y-b.y);if(d<360){b.a=Math.atan2(player.y-b.y,player.x-b.x)}b.x+=Math.cos(b.a)*(.5+Math.random*.25)*dt;b.y+=Math.sin(b.a)*(.5+Math.random*.25)*dt;b.x=Math.max(20,Math.min(world-20,b.x));b.y=Math.max(20,Math.min(world-20,b.y));b.cd-=dt;if(d<220&&b.cd<0&&Math.random()<.025*dt){b.cd=50;let a=Math.atan2(player.y-b.y,player.x-b.x);bullets.push({x:b.x,y:b.y,vx:Math.cos(a)*5,vy:Math.sin(a)*5,life:55,enemy:true})}}
 for(let b of bullets){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(!b.enemy){for(let z of bots){if(Math.hypot(b.x-z.x,b.y-z.y)<18){z.hp-=34;b.life=0;if(z.hp<=0){z.dead=true;kills++;alive--;toast('ELIMINAZIONE');updateHUD()}}}}else if(Math.hypot(b.x-player.x,b.y-player.y)<15){player.hp-=4;b.life=0;let f=document.getElementById('damageFlash');f.style.boxShadow='inset 0 0 90px rgba(255,40,40,.8)';setTimeout(()=>f.style.boxShadow='inset 0 0 0 rgba(255,40,40,0)',100);updateHUD();if(player.hp<=0)end(false)}}bullets=bullets.filter(b=>b.life>0&&b.x>0&&b.x<world&&b.y>0&&b.y<world);bots=bots.filter(b=>!b.dead);
 for(let l of loot){if(!l.taken&&Math.hypot(player.x-l.x,player.y-l.y)<24){l.taken=true;if(l.type==='ammo'){reserve+=45;toast('MUNIZIONI +45')}else{player.hp=Math.min(100,player.hp+30);toast('MEDKIT +30')}updateHUD()}}
 if(alive<=1&&kills>0)end(true);drawMap();}
function worldToScreen(x,y){let dpr=devicePixelRatio;return {x:(x-player.x)*dpr+W/2,y:(y-player.y)*dpr+H/2}}
function draw(){ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);let dpr=devicePixelRatio;
 ctx.fillStyle='#4d7a62';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(W/2-player.x*dpr,H/2-player.y*dpr);
 ctx.fillStyle='#78945d';for(let x=0;x<world;x+=120)for(let y=0;y<world;y+=120){ctx.fillRect(x*dpr,y*dpr,118*dpr,118*dpr)}
 ctx.fillStyle='#596d67';for(let x=0;x<world;x+=200){ctx.fillRect(x*dpr,0,32*dpr,world*dpr)}for(let y=0;y<world;y+=190){ctx.fillRect(0,y*dpr,world*dpr,28*dpr)}
 ctx.fillStyle='#d0c5a2';ctx.fillRect(340*dpr,280*dpr,520*dpr,360*dpr);ctx.fillStyle='#a79e82';for(let i=0;i<5;i++){ctx.fillRect((380+i*90)*dpr,320*dpr,55*dpr,90*dpr);ctx.fillRect((380+i*90)*dpr,470*dpr,55*dpr,120*dpr)}
 ctx.fillStyle='#354f46';ctx.beginPath();ctx.arc(600*dpr,600*dpr,165*dpr,0,7);ctx.fill();ctx.fillStyle='#82b79e';ctx.beginPath();ctx.arc(600*dpr,600*dpr,125*dpr,0,7);ctx.fill();
 for(let l of loot){if(!l.taken){ctx.fillStyle=l.type==='ammo'?'#d9ff36':'#67d8ef';ctx.fillRect((l.x-7)*dpr,(l.y-7)*dpr,14*dpr,14*dpr)}}
 for(let b of bots){ctx.save();ctx.translate(b.x*dpr,b.y*dpr);ctx.rotate(b.a);ctx.fillStyle='#26343a';ctx.fillRect(-10*dpr,-8*dpr,20*dpr,16*dpr);ctx.fillStyle=b.color;ctx.fillRect(-6*dpr,-6*dpr,12*dpr,12*dpr);ctx.fillStyle='#111';ctx.fillRect(5*dpr,-3*dpr,16*dpr,6*dpr);ctx.restore();ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect((b.x-12)*dpr,(b.y-22)*dpr,24*dpr,4*dpr);ctx.fillStyle='#ef665e';ctx.fillRect((b.x-12)*dpr,(b.y-22)*dpr,24*dpr*(b.hp/70),4*dpr)}
 ctx.save();ctx.translate(player.x*dpr,player.y*dpr);ctx.rotate(player.a);ctx.fillStyle='#18262b';ctx.fillRect(-11*dpr,-9*dpr,22*dpr,18*dpr);ctx.fillStyle='#d9ff36';ctx.fillRect(-7*dpr,-7*dpr,14*dpr,14*dpr);ctx.fillStyle='#1b2325';ctx.fillRect(7*dpr,-4*dpr,20*dpr,8*dpr);ctx.restore();
 ctx.fillStyle='#d9ff36';for(let b of bullets){ctx.beginPath();ctx.arc(b.x*dpr,b.y*dpr,3*dpr,0,7);ctx.fill()}ctx.restore();
 ctx.strokeStyle='rgba(217,255,54,.8)';ctx.lineWidth=4*dpr;ctx.beginPath();ctx.arc(W/2,H/2,Math.min(W,H)*.42,0,7);ctx.stroke();drawMap();}
function drawMap(){let c=document.getElementById('map'),x=c.getContext('2d');c.width=c.width;x.fillStyle='#52766a';x.fillRect(0,0,190,190);x.fillStyle='#748c60';for(let i=0;i<6;i++)x.fillRect(i*34,0,28,190);x.fillStyle='#3a5149';x.fillRect(70,55,55,70);x.fillStyle='#fff';x.beginPath();x.arc(player.x/1200*190,player.y/1200*190,4,0,7);x.fill();x.fillStyle='#d9ff36';for(let b of bots.slice(0,8)){x.beginPath();x.arc(b.x/1200*190,b.y/1200*190,2,0,7);x.fill()}}
addEventListener('mouseup',()=>mouse.down=false);addEventListener('touchmove',e=>{e.preventDefault();let r=canvas.getBoundingRect();mouse={x:e.touches[0].clientX,y:e.touches[0].clientY,down:true}}, {passive:false});
