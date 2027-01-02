// All distances are in stage fractions. One turn of the dial advances one pack.
export const wrap = (n, count = 3) => ((n % count) + count) % count
const unit = x => Math.min(1, Math.max(0,x))

export function camera(i, dial, scroll, pointer, entrance) {
  const phase = (i-dial)*Math.PI*2/3
  const side = Math.sin(phase)
  const depth = (1+Math.cos(phase))/2
  const near = Math.pow(depth,2)
  const tilt = side*(9 + 15*scroll + 7*entrance)
  return {
    x: 50 + side*(34 + scroll*3) + pointer*depth*3,
    base: 4 + (1-depth)*10 - near*scroll*11 - entrance*(10+depth*8),
    height: (58 + 42*depth)*(1 + scroll*(near*.34-.06) - entrance*.16),
    tilt: tilt + pointer*3 + near*(scroll*13 - 3) - 8*entrance,
    frame: unit(.37 - .24*side + pointer*.2 + .49*scroll - entrance*.32),
    z: Math.round(depth*100)
  }
}

export function exposure(value) {
  const pos = unit(value)*24
  const frame = Math.floor(pos)
  return [frame,Math.min(frame+1,24),pos-frame]
}

// Interpolate premultiplied pixels rather than opacity stacking the two silhouettes.
export function paint(ctx, sheet, value) {
  const [a,b,w] = exposure(value)
  const sw = sheet.naturalWidth/5, sh = sheet.naturalHeight/5
  const {width,height} = ctx.canvas
  const draw = i => ctx.drawImage(sheet, i%5*sw, Math.floor(i/5)*sh, sw, sh, 0, 0, width, height)
  ctx.clearRect(0,0,width,height)
  ctx.globalCompositeOperation='source-over'
  ctx.globalAlpha=1-w
  draw(a)
  if (w) {
    ctx.globalCompositeOperation='lighter'
    ctx.globalAlpha=w
    draw(b)
  }
  ctx.globalAlpha=1
  ctx.globalCompositeOperation='source-over'
}
