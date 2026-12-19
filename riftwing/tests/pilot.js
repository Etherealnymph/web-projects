(function(root){
  'use strict';
  const {angleDiff}=typeof module==='undefined'?RW:require('../src/combat.js');
  // Test pilot. Produces the same controls as the keyboard and mouse and never
  // changes the ship's health, ammo, weapon timing, score or AI state.
  class Pilot{
    constructor(){
      this.current=null;this.stage=0;this.lag=.18;
      this.last=0;this.cool=0;this.activations=[];
    }
    choose(battle){
      const order=['rapid','swarm','arc','vamp','pulse','blink','repair'];
      return order.find(id=>battle.choices.some(u=>u.id===id));
    }
    control(battle,dt){
      const p=battle.player,t=battle.stageTime;
      if(this.stage!==battle.stage){
        this.stage=battle.stage;this.current=null;this.last=0;this.cool=0;
      }
      if(battle.phase!=='combat')return {};
      const boss=battle.level===2;
      if(!battle.canHit(this.current)){
        this.current=battle.nearest();
        if(boss){
          const big=battle.enemies.filter(e=>e.big&&battle.canHit(e));
          big.sort((a,b)=>a.pos.distanceTo(p.pos)-b.pos.distanceTo(p.pos));
          if(big.length)this.current=big[0];
        }
        this.lag=t<.1?.19:.21;
      }
      this.lag-=dt;
      this.cool-=dt;
      const x=.46*Math.sin(t*1.27+.12);
      const y=.15*Math.sin(t*2.13-.16);
      const input={x,y};
      if(!this.current)return input;
      const v=this.current.pos.clone().sub(p.pos);
      const distance=v.length();v.normalize();
      const yaw=angleDiff(Math.atan2(-v.x,-v.z),p.yaw)+.013*Math.sin(t*4.29);
      const pitch=Math.asin(v.y)-p.pitch+.014*Math.cos(t*3.5);
      const error=Math.hypot(yaw,pitch);
      if(this.lag<=0){
        const rate=Math.min(8,1.88/Math.max(.0001,error));
        input.dx=-yaw*rate*dt;input.dy=-pitch*rate*dt;
        input.fire=error<.16;
        input.missile=!!battle.locked&&t>this.last+.95&&this.current.hp>36;
        if(input.missile&&battle.lock===1&&p.missiles&&p.missileDelay<=0)this.last=t;
      }
      if(!boss&&distance<62)input.z=-.41;
      if(boss)input.z=t<1.3?.69:distance>245?.21:0;
      if(battle.beams[0]?.warning<.43||battle.rounds.some(r=>r.kind!=='missile'&&r.pos.distanceTo(p.pos)<19)){
        if(battle.dash(p.pos.x>0?-1:1,0))this.activations.push('dash');
      }
      if(p.charge>=100&&this.cool<=0&&(!boss&&battle.enemies.length>=3||boss&&p.heat>.5)){
        if(battle.pulse()){this.cool=3.7;this.activations.push('pulse');}
      }
      return input;
    }
    step(battle,dt=1/120){
      if(battle.phase==='upgrade')battle.selectUpgrade(this.choose(battle));
      battle.tick(dt,this.control(battle,dt));
      return battle.drain();
    }
  }
  if(typeof module!=='undefined')module.exports=Pilot;else root.Pilot=Pilot;
})(globalThis);
