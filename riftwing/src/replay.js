(function(root){
  'use strict';
  const rate=120,windowSeconds=12,empty=Object.freeze([]);
  // Copy live simulation objects without serialising vectors or losing shared target
  // references. The obstacle field and difficulty table are read-only across a sortie.
  function snapshot(game){
    const seen=new Map([[game.rocks,game.rocks],[game.cfg,game.cfg],[game.events,[]]]);
    function clone(obj){
      if(obj===null||typeof obj!=='object')return obj;
      if(seen.has(obj))return seen.get(obj);
      if(obj.isVector3||obj.isQuaternion)return obj.clone();
      if(obj instanceof Set)return new Set(obj);
      const next=Array.isArray(obj)?[]:Object.create(Object.getPrototypeOf(obj));
      seen.set(obj,next);
      for(const key of Object.keys(obj))next[key]=clone(obj[key]);
      return next;
    }
    const state=clone(game);state.rand=game.rand.copy();
    return state;
  }
  class FlightLog{
    constructor(game){
      this.game=game;this.pending=[];this.blocks=[];
      this.checkpoint();
    }
    checkpoint(){
      this.blocks.push({start:snapshot(this.game),inputs:[]});
      if(this.blocks.length>windowSeconds+1)this.blocks.shift();
    }
    command(name,...args){
      this.pending.push([name,...args]);
      return this.game[name](...args);
    }
    step(input){
      if(this.game.phase!=='combat'&&this.game.phase!=='cleared')return;
      this.blocks.at(-1).inputs.push({controls:{...input},commands:this.pending.length?this.pending:empty});
      if(this.pending.length)this.pending=[];
      this.game.tick(1/rate,input);
      if(this.blocks.at(-1).inputs.length===rate)this.checkpoint();
    }
    open(){return new Playback(this.blocks);}
  }
  class Playback{
    constructor(blocks){
      this.blocks=blocks;
      const count=(blocks.length-1)*rate+blocks.at(-1).inputs.length;
      this.length=Math.min(windowSeconds*rate,count);
      this.skip=count-this.length;this.jump(0);
    }
    get elapsed(){return this.cursor-this.skip;}
    get finished(){return this.elapsed>=this.length;}
    jump(frame){
      const end=this.skip+Math.max(0,Math.min(this.length,Math.round(frame)));
      const slot=Math.floor(end/rate);
      this.game=snapshot(this.blocks[slot].start);
      this.cursor=slot*rate;this.control={};
      this.advance(end-this.cursor);this.game.drain();
      if(this.cursor>0)this.control=this.blocks[Math.floor((this.cursor-1)/rate)].inputs[(this.cursor-1)%rate].controls;
    }
    advance(steps){
      while(steps-->0&&!this.finished){
        const rec=this.blocks[Math.floor(this.cursor/rate)].inputs[this.cursor%rate];
        for(const [name,...args] of rec.commands)this.game[name](...args);
        this.control=rec.controls;
        this.game.tick(1/rate,this.control);this.cursor++;
      }
    }
  }
  if(typeof module!=='undefined')module.exports=FlightLog;
  else root.FlightLog=FlightLog;
})(globalThis);
