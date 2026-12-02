import styles from './materials.module.css'

const scenes = [
  { material:'wood', file:'woodgrain', direction:120 },
  { material:'fire', file:'embers', direction:120 },
  { material:'earth', file:'strata', direction:25 },
  { material:'metal', file:'alloy', direction:90 },
  { material:'water', file:'water', direction:165 },
]
const path = '/folio/materials/'

function ease(start:number, end:number, value:number) {
  const x = Math.min(1, Math.max(0, (value-start)/(end-start)))
  return x*x*(3-2*x)
}

// Keep the outgoing exposure under the incoming mask until the new plate covers the frame.
// Every value comes from scroll distance, including when the visitor scrubs backwards.
export function exposeMaterials(layers:HTMLElement[], progress:number, reduced:boolean) {
  layers.forEach((layer, index) => {
    const local = progress-index
    const enters = index === 0 ? 1 : ease(-.82,-.10,local)
    const covered = index < scenes.length-1 && local >= .90
    const visible = enters>0 && !covered && progress<4.6
    layer.toggleAttribute('data-hidden', !visible)
    if (!visible) return

    const position = Math.max(-1,Math.min(1,local))
    layer.style.setProperty('--travel', String(reduced ? 0 : position))
    layer.style.opacity = String(reduced ? enters : 1)
    if (!reduced && enters < 1) {
      const edge = -35 + 136*enters
      layer.style.maskImage = index === 2
        ? 'radial-gradient(ellipse farthest-corner at 50% 50%,black '+edge+'%, transparent '+(edge+34)+'%)'
        : 'linear-gradient('+scenes[index].direction+'deg,black '+edge+'%,transparent '+(edge+34)+'%)'
    } else layer.style.maskImage = 'none'
    if (index===0) {
      layer.style.setProperty('--opening-light', String(.74+.24*ease(0,.26,progress)))
    }
  })
}

export default function MaterialBackdrop() {
  return <div className={styles.backdrop} aria-hidden="true">
    {scenes.map(({material,file},index)=>
      <div key={material} data-material={material} data-hidden={index===0 ? undefined : true} className={styles.plate}>
        <picture>
          <source media="(max-width:660px)" srcSet={path+file+'-mobile.webp'}/>
          <img src={path+file+'.webp'} alt="" decoding="async" fetchPriority={index===0?'high':'low'} />
        </picture>
        {index>0 && <i className={styles.light}/>}
      </div>
    )}
  </div>
}
