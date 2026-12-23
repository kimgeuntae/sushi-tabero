// Each piece crosses the same point on the rail at its scheduled beat.
export const RAIL = Object.freeze({ target:260, y:475, perBeat:190, spacing:95, travel:4, subdivision:.5 });

export function railBpm(eaten) {
  return Math.min(200,88+Math.floor(eaten/4)*6);
}

export function makeRailPhrase(start, beat, seconds, eaten=0, random=Math.random) {
  const level=Math.floor(Math.max(seconds/20,eaten/8));
  const intensity=Math.min(1,eaten/24);
  const count=level===0?(random()<.55?1:2):(random()<.35?2:random()<.65?3:1);
  const gap=random()<intensity?2:3;
  const gaps=count===3?[0,gap,gap*2]:count===2?[0,gap]:[0];
  let previousGap=0, previousGiant=false;
  const plates=gaps.map((gap,plateIndex)=>{
    const giant=eaten>=12 && random()<.12;
    if (plateIndex===0) previousGap=giant?2:0;
    else previousGap+=Math.max(gap-gaps[plateIndex-1],giant || previousGiant?4:0);
    const spawn=start+previousGap*beat;
    previousGiant=giant;
    if (giant) {
      const required=4+Math.floor(random()*3);
      const first=spawn+RAIL.travel*beat;
      return {id:plateIndex,spawn,beat,first,visible:false,missed:false,notes:[{
        kind:'giant',type:Math.floor(random()*4),target:first,status:'pending',hits:0,required
      }]};
    }
    const size=level===0?(random()<.7?1:2):1+Math.floor(random()*3);
    const mixed=level>=1 && random()<.22;
    const n=mixed?3:size;
    const first=spawn+RAIL.travel*beat;
    const notes=Array.from({length:n},(_,i)=>({
      kind:mixed && i===1?'wasabi':'sushi',
      type:Math.floor(random()*4),
      target:first+i*RAIL.subdivision*beat,
      status:'pending'
    }));
    return {id:plateIndex,spawn,beat,notes,first,visible:false,missed:false};
  });
  return {plates,next:plates.at(-1).spawn+(previousGiant?4:3-intensity)*beat};
}

export function giantWindow(beat) {
  return Math.max(.5,Math.min(.75,beat*1.1));
}

export function railX(plate,t) {
  // Slow the giant near the target, returning smoothly to normal speed outside it.
  let remaining=plate.first-t;
  if (plate.notes[0].kind==='giant') {
    const zone=giantWindow(plate.beat)*1.5;
    const u=remaining/zone;
    if (Math.abs(u)<1) remaining*=1-.35*(1-u*u)**2;
  }
  const firstOffset=-(plate.notes.length-1)*RAIL.spacing/2;
  return RAIL.target+RAIL.perBeat*remaining/plate.beat-firstOffset;
}
export function noteOffset(index,count) {
  return (index-(count-1)/2)*RAIL.spacing;
}
export function nearestNote(plates,t) {
  let found=null;
  for (const plate of plates) for (let i=0;i<plate.notes.length;i++) {
    const note=plate.notes[i];
    if (note.status!=='pending' || plate.spawn>t) continue;
    const delta=t-note.target;
    if (!found || Math.abs(delta)<Math.abs(found.delta)) found={plate,note,index:i,delta};
  }
  return found;
}
