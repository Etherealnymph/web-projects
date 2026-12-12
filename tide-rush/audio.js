(function(T){
  'use strict';
  const {hz,clamp}=SoundStage, {sin,hypot,abs}=Math;
  // Four phrases of "Sunline". Bass, syncopated keys and percussion enter in layers.
  const progression=[
    [38,53,57,60,64],[34,53,57,62,65],[41,53,57,60,67],[36,52,55,60,62],
    [38,53,57,60,64],[34,53,58,62,69],[31,50,53,58,65],[36,52,55,62,67]
  ];
  const hooks=[[0,2,3,1,2,1,0,2],[3,1,0,2,1,2,3,2],[1,3,2,1,0,1,3,1]];
  class AudioEngine extends SoundStage {
    constructor(){super(124);this.track=0;this.pan=0;this.speed=0;this.combo=0;}
    build(){
      this.idle=this.layer(this.movement,'motor');
      this.vibration=this.layer(this.movement,'bass');
      this.jet=this.layer(this.movement,'blade');
      this.turbulence=this.layer(this.movement,'noise','bandpass',1.25);
      this.rival=this.layer(this.movement,'motor');
      this.sides=[-1,1].map(side=>({
        side,wake:this.layer(this.scene,'noise','bandpass',.53),
        breeze:this.layer(this.scene,'noise','bandpass',.46)
      }));
    }
    compose(step,delay){
      const n=step%16,b=Math.floor(step/16)%32,chord=progression[b%8];
      const root=chord[0],beat=this.score,hot=this.speed>.77||this.boosted;
      const d=delay+(n%2?.009:0);
      if(n===0){
        chord.slice(1).forEach((note,i)=>{
          const f=hz(note);
          this.tone(beat,f,.040,2.32,'velvet',d+.012*i,[-.46,.38,-.19,.55][i],f*1.003,.23,.60);
        });
      }
      if(n%4===0){
        this.tone(beat,114,.39,.33,'sine',d,0,42,.003);
        this.tone(beat,196,.095,.095,'bass',d,0,97,.002);
        this.hiss(beat,3200,570,.11,.052,d);
      }
      if(n%4===2||n===13&&b%2){
        const f=hz(root+(n===14&&b%2?12:0));
        this.tone(beat,f,.176,.34,'bass',d,0,f,.008,.29);
      }
      if(n===4||n===12){
        this.hiss(beat,1640,1120,.164,.17,d,-.16);
        this.hiss(beat,3160,1480,.123,.23,d+.014,.27);
        this.tone(beat,201,.092,.135,'sine',d,0,152);
      }
      if(n%4===2||((hot||b%8>=4)&&n%2)){
        const open=n%4===2;
        this.hiss(beat,8600,6700,open?.067:.035,open?.129:.062,d,n%3?.42:-.38,.002,1.5);
      }
      if([0,3,6,10,12,15].includes(n)||hot&&n===8){
        const index=hooks[this.track][(Math.floor(n/2)+Math.floor(b/2))%8];
        const f=hz(chord[index+1]+12);
        this.tone(beat,f,.139,.68,'key',d,sin(step*.89)*.36,f*1.001,.009,.10);
        this.tone(beat,f*2,.026,.40,'sine',d+.013,-sin(step*.89)*.44);
        if(n===0||n===10)this.tone(beat,f/2,.089,.75,'velvet',d+.016,.26,f*.501,.027,.25);
      }
      if(b%8===7&&n===13)this.hiss(beat,800,5300,.11,.54,d,0,.31);
    }
    sound(type){
      if(!this.canPlay(type,type==='hit'?.18:.045))return;
      if(['gate','perfect','land','finish','hit'].includes(type))this.makeSpace();
      const pan=this.pan,fx=this.fx;
      switch(type){
        case 'hit':
          this.tone(fx,118,.43,.32,'bass',0,pan,38,.002);
          this.hiss(fx,2140,320,.48,.36,0,pan);
          this.hiss(fx,420,110,.42,.31,.035,-pan);break;
        case 'land':
          this.tone(fx,96,.33,.41,'sine',0,0,38,.004);
          for(const side of [-1,1]){
            this.hiss(fx,680,138,.64,.57,0,side*.46,.024);
            this.hiss(fx,1850,650,.46,1,.034,side*.73,.09);
            this.hiss(fx,5120,2300,.17,.67,.11,side*.83,.064);
          }break;
        case 'jump':
          this.hiss(fx,440,2330,.42,.62,0,-.26,.13);
          this.tone(fx,89,.16,.46,'bass',0,.11,253,.03);break;
        case 'roll':
          for(let i=0;i<4;i++)this.hiss(fx,640+i*340,3100-i*500,.205,.6,.17*i,sin(i*1.6+.2),.12);
          break;
        case 'boost':
          this.tone(fx,50,.22,.38,'motor',0,0,125,.02);
          this.hiss(fx,380,3500,.43,.64,0,-.36,.095);
          this.hiss(fx,650,5400,.27,.58,.058,.52,.12);break;
        case 'gate':case 'perfect':{
          const base=[62,65,67,69,72][Math.min(4,Math.max(0,this.combo-1))];
          this.chime(type==='perfect'?[base,base+7,base+12]:[base,base+7],pan,.071,.146);break;
        }
        case 'miss':this.tone(fx,281,.095,.32,'key',0,0,175);break;
        case 'finish':
          this.tone(fx,114,.28,.64,'bass',0,0,42);
          this.chime([62,65,69,72,76,81],0,.102,.19);
          [50,57,65,69].forEach((n,i)=>this.tone(fx,hz(n),.109,2.07,'velvet',.43,(i-1.5)*.24,hz(n),.13,.28));
          break;
        case 'go':this.chime([74,81,86],0,.056,.19);this.hiss(fx,660,2200,.28,.45,0,0,.04);break;
        case 'count':this.tone(fx,587.33,.215,.28,'key');this.tone(fx,110,.24,.18,'sine',0,0,50);break;
        case 'select':this.chime([69,76],0,.09,.14);break;
        case 'click':this.tone(fx,784,.076,.107,'key',0,0,626);break;
      }
    }
    update(mode,race){
      if(!this.ctx||!race)return;
      const t=this.time,p=race.player,drive=mode==='race',live=drive||mode==='countdown';
      if(mode!==this.current){
        this.current=mode;
        this.mode(drive,live?1:mode==='menu'?.72:0,live?1:0);
        if(mode==='countdown'){this.step=0;this.next=t;this.boosted=false;}
      }else if(!this.enabled||t-this.last<1/30)return;
      this.last=t;this.track=race.path.id;this.combo=race.combo;
      const v=this.speed=live?clamp(p.speed/58):0;
      const turn=clamp(p.side/23,-1,1),air=p.h>0,boost=drive&&p.boost;
      if(boost&&!this.boosted)this.sound('boost');
      this.boosted=boost;this.pan=turn*.46;
      const rpm=32+v*64+(boost?9:0)+(air?15:0)+.54*sin(t*14)+.38*sin(t*19);
      const cutoff=138+v*510+(boost?330:0);
      this.idle(.079+v*.057,rpm,cutoff,-.085);
      this.vibration(.05+v*.029,rpm*.502,178,.09);
      this.jet(v*(boost?.064:.022),rpm*1.514,cutoff*1.61,.18);
      this.turbulence(.044+v*.079,0,rpm*3.2,-.08);
      const water=air?.025:1;
      for(const {side,wake,breeze} of this.sides){
        const pulse=.79+.13*sin(t*1.8+side)+.074*sin(t*6.1+side*2);
        wake(water*(.04+.117*v+.136*abs(turn))*(1-.38*side*turn)*pulse,0,405+658*v+450*abs(turn),side*.72,.068);
        breeze((.022+v*v*.073+(air?.083:0))*(1+.14*sin(t*.73+side)),0,240+1170*v+this.track*137,side*.58,.12);
      }
      // One nearest rival supplies the passing sound, including approach and fall-off.
      let closest=30,position=0,note=76;
      if(drive)for(const other of race.rivals){
        const dx=other.x-p.x,dz=other.s-p.s,r=hypot(dx,dz);
        if(r>=closest)continue;
        closest=r;position=dx/(2+abs(dx));note=34+other.speed*1.28+(p.speed-other.speed)*dz/(r+1)*.39;
      }
      this.rival(.109*(1-closest/30)**1.5,note,560-closest*12,position);
    }
  }
  T.AudioEngine=AudioEngine;
})(Tide);

