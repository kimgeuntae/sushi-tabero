// Each piece crosses the same point on the rail at its scheduled beat.
export const RAIL = Object.freeze({ target:260, y:475, perBeat:190, spacing:95, travel:4, subdivision:.5 });

export function railBpm(combo) {
  return Math.min(200,88+Math.floor(combo/4)*6);
}

export function makeRailPhrase(start, beat, seconds, combo=0, random=Math.random) {
  const level=Math.floor(Math.max(seconds/20,combo/8));
  const intensity=Math.min(1,combo/24);
  const count=level===0?(random()<.55?1:2):(random()<.35?2:random()<.65?3:1);
  const gap=random()<intensity?2:3;
  const gaps=count===3?[0,gap,gap*2]:count===2?[0,gap]:[0];
  const plates=gaps.map((gap,plateIndex)=>{
    const size=level===0?(random()<.7?1:2):1+Math.floor(random()*3);
    const mixed=level>=1 && random()<.22;
    const n=mixed?3:size;
    const spawn=start+gap*beat;
    const first=spawn+RAIL.travel*beat;
    const notes=Array.from({length:n},(_,i)=>({
      kind:mixed && i===1?'wasabi':'sushi',
      type:Math.floor(random()*4),
      target:first+i*RAIL.subdivision*beat,
      status:'pending'
    }));
    return {id:plateIndex,spawn,beat,notes,first,visible:false,missed:false};
  });
  return {plates,next:plates.at(-1).spawn+(3-intensity)*beat};
}

export function railX(plate,t) {
  const firstOffset=-(plate.notes.length-1)*RAIL.spacing/2;
  return RAIL.target+RAIL.perBeat*(plate.first-t)/plate.beat-firstOffset;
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
