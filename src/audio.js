// The beat clock and the placement cues use the same scheduled audio clock.
export class Sound {
  constructor() {
    this.enabled=true;
    this.ctx=null;
    this.voices=new Set();
    this.bus=null;
  }
  async init() {
    try {
      const AudioContext=window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      if (!this.ctx || this.ctx.state==='closed') {
        this.ctx=new AudioContext();
        const c=this.ctx;
        this.bus=c.createGain();
        this.bus.gain.value=1.6;
        const compressor=c.createDynamicsCompressor();
        compressor.threshold.value=-18;
        compressor.ratio.value=3;
        this.bus.connect(compressor);
        compressor.connect(c.destination);
        this.noise=c.createBuffer(1,Math.ceil(c.sampleRate*.12),c.sampleRate);
        const data=this.noise.getChannelData(0);
        for (let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
      }
      if (this.ctx.state!=='running') await this.ctx.resume();
      return this.ctx.state==='running';
    } catch {
      return false;
    }
  }
  track(source, nodes) {
    this.voices.add(source);
    source.onended=()=>{
      this.voices.delete(source);
      source.disconnect();
      for (const node of nodes) node.disconnect();
    };
  }
  tone(freq, duration, type, volume, at, end=freq) {
    if (!this.ctx || !this.enabled || this.ctx.state!=='running') return;
    const c=this.ctx, t=Math.max(at ?? c.currentTime,c.currentTime);
    const osc=c.createOscillator(), gain=c.createGain();
    osc.type=type;
    osc.frequency.setValueAtTime(freq,t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+duration);
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.exponentialRampToValueAtTime(volume,t+.006);
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(gain);
    gain.connect(this.bus);
    this.track(osc,[gain]);
    osc.start(t);
    osc.stop(t+duration+.01);
  }
  click(at, frequency=1500, volume=.12) {
    if (!this.ctx || !this.enabled || this.ctx.state!=='running') return;
    const c=this.ctx, t=Math.max(at,c.currentTime);
    const source=c.createBufferSource(), filter=c.createBiquadFilter(), gain=c.createGain();
    source.buffer=this.noise;
    filter.type='bandpass';
    filter.frequency.value=frequency;
    filter.Q.value=1.2;
    gain.gain.setValueAtTime(volume,t);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.045);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.bus);
    this.track(source,[filter,gain]);
    source.start(t);
    source.stop(t+.05);
  }
  stop() {
    for (const voice of this.voices) { try { voice.stop(); } catch {} }
    this.voices.clear();
  }
  beat(index, delay, beatLength=60/88) {
    if (!this.ctx) return;
    const t=this.ctx.currentTime+Math.max(0,delay);
    const melody=[62,65,67,69,67,65,62,60,62,65,69,72,69,67,65,62];
    const roots=[38,36,41,38];
    const hz=n=>440*Math.pow(2,(n-69)/12);
    const step=index%16, root=roots[Math.floor(step/4)];
    // Taiko pulse, plucked melody, bass and an offbeat accompaniment.
    if (index%4===0) this.tone(150,.23,'sine',.23,t,48);
    else this.tone(index%2===0?220:390,.055,'triangle',.055,t,150);
    const n=melody[step];
    this.tone(hz(n),.25,'triangle',.10,t,hz(n)*.998);
    this.tone(hz(n)*2,.10,'sine',.028,t);
    if (index%2===0) this.tone(hz(root),.32,'sine',.12,t);
    const off=t+beatLength*.5;
    this.tone(hz(root+24+(index%2===0?7:12)),.13,'triangle',.036,off);
  }
  effect(kind, delay=0) {
    if (!this.ctx) return;
    const t=this.ctx.currentTime+Math.max(0,delay);
    if (kind==='plate') {
      this.click(t,2700,.16);
      this.tone(780,.16,'sine',.12,t,510);
      this.tone(310,.09,'triangle',.09,t,160);
    }
    if (kind==='serve' || kind==='echo') {
      // A short wooden tap for each individual piece landing on the plate.
      this.click(t,1900,.24);
      this.tone(520,.065,'triangle',.19,t,210);
      this.tone(175,.08,'sine',.11,t,85);
    }
    if (kind==='PERFECT') {
      this.tone(880,.12,'sine',.12,t);
      this.tone(1320,.14,'sine',.07,t+.055);
    }
    if (kind==='GOOD') this.tone(660,.13,'triangle',.1,t);
    if (kind==='MISS') this.tone(180,.22,'triangle',.12,t,75);
    if (kind==='bite') {
      this.click(t,1100,.12);
      this.tone(190,.065,'triangle',.11,t,85);
    }
    if (kind==='toss') {
      this.click(t,550,.1);
      this.tone(620,.22,'triangle',.09,t,170);
    }
    if (kind==='flick') this.tone(440,.18,'triangle',.1,t,1100);
    if (kind==='anger') {
      this.click(t,700,.2);
      this.tone(110,.32,'sawtooth',.065,t,55);
    }
  }
}
