// All sounds are synthesized locally. The scheduler shares the game's beat times.
export class Sound {
  constructor() { this.enabled=true; this.ctx=null; this.voices=new Set(); }
  async init() {
    try {
      const AudioContext=window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.ctx ||= new AudioContext();
      if (this.ctx.state==='suspended') await this.ctx.resume();
    } catch { this.ctx=null; }
  }
  tone(freq, duration, type, volume, at, end=freq) {
    if (!this.ctx || !this.enabled) return;
    const c=this.ctx, t=Math.max(at ?? c.currentTime,c.currentTime);
    const osc=c.createOscillator(), gain=c.createGain();
    osc.type=type; osc.frequency.setValueAtTime(freq,t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+duration);
    gain.gain.setValueAtTime(0.0001,t);
    gain.gain.exponentialRampToValueAtTime(volume,t+0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001,t+duration);
    osc.connect(gain); gain.connect(c.destination); osc.start(t); osc.stop(t+duration+0.02);
    this.voices.add(osc);
    osc.onended=()=>{this.voices.delete(osc); osc.disconnect(); gain.disconnect();};
  }
  stop() {
    for (const voice of this.voices) { try { voice.stop(); } catch {} }
    this.voices.clear();
  }
  beat(index, delay) {
    if (!this.ctx) return;
    const t=this.ctx.currentTime+Math.max(0,delay);
    const melody=[62,65,67,69,67,65,62,60,62,65,69,72,69,67,65,62];
    const hz=n=>440*Math.pow(2,(n-69)/12);
    if (index%4===0) this.tone(140,.24,'sine',.22,t,48);
    else this.tone(index%2===0?220:390,.055,'triangle',.065,t,150);
    const n=melody[index%melody.length];
    this.tone(hz(n),.24,'triangle',.085,t,hz(n)*.998);
    this.tone(hz(n)*2,.11,'sine',.025,t);
    if (index%4===0) this.tone(hz(n-24),.42,'sine',.10,t);
  }
  effect(kind) {
    if (!this.ctx) return;
    const t=this.ctx.currentTime;
    if (kind==='serve') this.tone(330,.08,'triangle',.12,t,170);
    if (kind==='PERFECT') { this.tone(880,.12,'sine',.12,t); this.tone(1320,.14,'sine',.07,t+.055); }
    if (kind==='GOOD') this.tone(660,.13,'triangle',.1,t);
    if (kind==='MISS') this.tone(180,.22,'triangle',.12,t,75);
    if (kind==='bite') {
      this.tone(190,.065,'triangle',.11,t,85);
      this.tone(480,.04,'square',.025,t+.035,210);
    }
    if (kind==='anger') this.tone(110,.32,'sawtooth',.065,t,55);
    if (kind==='flick') this.tone(440,.18,'triangle',.1,t,1100);
    if (kind==='wasabi') this.tone(360,.30,'sawtooth',.055,t,780);
  }
}
