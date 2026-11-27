import {assessmentStatus,teachingPerspectives,teachingPoints,type Item} from './domain'

const labels=['目標','教材','授業展開','発問','板書・ICT','振り返り']
const point=(axis:number,score:number)=>{
  const angle=Math.PI*axis/3
  return {x:180+32*score*Math.sin(angle),y:133-32*score*Math.cos(angle)}
}
const vertices=(score:number)=>labels.map((_,axis)=>{
  const {x,y}=point(axis,score)
  return `${x},${y}`
}).join(' ')

export function TeachingFeedback({items}:{items:Item[]}) {
  const rows=teachingPerspectives.map(name=>{
    const item=items.find(row=>row.name===name)
    const score=item&&item.grade!=='判定不能'?teachingPoints[item.grade]:undefined
    return {name,item,score}
  })
  return <>
    <section className="result teaching-radar">
      <h3>教員の指導評価（6観点）</h3>
      <p className="muted">A＝3点、B＝2点、C＝1点。判定不能の観点は点を付けません。</p>
      <svg viewBox="0 0 360 266" role="img" aria-label={rows.map(({name,score})=>`${name} ${score===undefined?'点数なし':score+'点'}`).join('、')}>
        {[1,2,3].map(score=><polygon key={score} points={vertices(score)} fill="none" stroke="#b7cde1"/>)}
        {labels.map((label,axis)=>{
          const end=point(axis,3)
          const caption=point(axis,3.62)
          return <g key={label}>
            <line x1={180} y1={133} x2={end.x} y2={end.y} stroke="#b7cde1"/>
            <text x={caption.x} y={caption.y+4} textAnchor="middle">{label}</text>
          </g>
        })}
        {rows.every(({score})=>score!==undefined)&&<polygon points={rows.map(({score},axis)=>{
          const {x,y}=point(axis,score!)
          return `${x},${y}`
        }).join(' ')} fill="#d6e9fc" fillOpacity=".75"/>}
        {rows.map(({score},axis)=>{
          if(score===undefined) return null
          const {x,y}=point(axis,score)
          const next=(axis+1)%rows.length
          const nextScore=rows[next].score
          const end=nextScore===undefined?undefined:point(next,nextScore)
          return <g key={axis}>
            {end&&<line x1={x} y1={y} x2={end.x} y2={end.y} stroke="#225d99" strokeWidth={2}/>}
            <circle cx={x} cy={y} r={4} fill="#225d99"/>
          </g>
        })}
        {[1,2,3].map(score=><text key={score} x={166} y={point(0,score).y+15} textAnchor="middle">{score}</text>)}
      </svg>
    </section>
    <section className="teaching-feedback">
      <h3>観点別フィードバック</h3>
      {rows.map(({name,item,score})=><article className="result" key={name}>
        <h4>{name} <span className="feedback-score">{score===undefined?(item?assessmentStatus(item):'評価記録なし'):`${item!.grade} · ${score}点`}</span></h4>
        <div className="feedback-pair">
          <div><b>できていること</b><p className="four-lines">{item?.reason||'この観点の記録がありません。'}</p></div>
          <div><b>次に伸ばすこと</b><p className="four-lines">{item?.improvement||'この観点の規準で授業を分析してください。'}</p></div>
        </div>
        {!!item?.evidence.length&&<details><summary>根拠発言を見る</summary>
          {item.evidence.map((entry,index)=><blockquote key={index}>行{entry.id} {entry.time}「{entry.quote}」</blockquote>)}
        </details>}
      </article>)}
    </section>
  </>
}
