import {assessmentNextCheck,assessmentStatus,teachingPerspectives,teachingPoints,type Item} from './domain'

const labels=['目標','教材','授業展開','発問','板書・ICT','振り返り']
const point=(axis:number,score:number,axes:number)=>{
  const angle=2*Math.PI*axis/axes
  return {x:180+32*score*Math.sin(angle),y:133-32*score*Math.cos(angle)}
}
export function TeachingFeedback({items}:{items:Item[]}) {
  const rows=teachingPerspectives.flatMap((name,index)=>{
    const item=items.find(row=>row.name===name)
    if(!item) return []
    const score=item.grade==='判定不能'?undefined:teachingPoints[item.grade]
    return [{name,label:labels[index],item,score}]
  })
  const axes=rows.length
  if(!axes) return null
  const chartPoint=(axis:number,score:number)=>point(axis,score,axes)
  const vertices=(scores:number[])=>scores.map((score,axis)=>{
    const {x,y}=chartPoint(axis,score)
    return `${x},${y}`
  }).join(' ')
  return <>
    <section className="result teaching-radar">
      <h3>教員の指導評価（{axes}観点）</h3>
      <p className="muted">A＝3点、B＝2点、C＝1点。判定不能の観点は点を付けません。</p>
      <svg viewBox="0 0 360 266" role="img" aria-label={rows.map(({name,score})=>`${name} ${score===undefined?'点数なし':score+'点'}`).join('、')}>
        {[1,2,3].map(score=>axes>=3
          ? <polygon key={score} points={vertices(rows.map(()=>score))} fill="none" stroke="#b7cde1"/>
          : <circle key={score} cx={180} cy={133} r={32*score} fill="none" stroke="#b7cde1"/>)}
        {rows.map(({label},axis)=>{
          const end=chartPoint(axis,3)
          const caption=chartPoint(axis,3.62)
          return <g key={label}>
            <line x1={180} y1={133} x2={end.x} y2={end.y} stroke="#b7cde1"/>
            <text x={caption.x} y={caption.y+4} textAnchor="middle">{label}</text>
          </g>
        })}
        {axes>=3&&rows.every(({score})=>score!==undefined)&&
          <polygon points={vertices(rows.map(({score})=>score!))} fill="#d6e9fc" fillOpacity=".75"/>}
        {rows.map(({score},axis)=>{
          if(score===undefined) return null
          const {x,y}=chartPoint(axis,score)
          const next=(axis+1)%rows.length
          const nextScore=rows[next].score
          const end=nextScore===undefined?undefined:chartPoint(next,nextScore)
          return <g key={axis}>
            {end&&(axes>=3||(axes===2&&axis===0))&&<line x1={x} y1={y} x2={end.x} y2={end.y} stroke="#225d99" strokeWidth={2}/>}
            <circle cx={x} cy={y} r={4} fill="#225d99"/>
          </g>
        })}
        {[1,2,3].map(score=><text key={score} x={166} y={chartPoint(0,score).y+15} textAnchor="middle">{score}</text>)}
      </svg>
    </section>
    <section className="teaching-feedback">
      <h3>観点別フィードバック</h3>
      <div className="teaching-feedback-grid">
        {rows.map(({name,item,score})=><article className="result teaching-feedback-card" key={name}>
          <header>
            <h4>{name}</h4>
            <span className="feedback-score" data-status={assessmentStatus(item)}>
              {score===undefined?assessmentStatus(item):`${item.grade} · ${score} / 3点`}
            </span>
          </header>
          <div className="teaching-feedback-note">
            <b className="feedback-observed">{item.grade==='判定不能'?'記録で確認できたこと':'できていること'}</b>
            <p className="four-lines">{item.reason}</p>
          </div>
          <div className="teaching-feedback-note">
            <b className="feedback-action">次に伸ばすこと</b>
            <p className="four-lines">{item.improvement}</p>
          </div>
          {item.grade==='判定不能'&&<div className="teaching-feedback-note feedback-check">
            <b>次に確認</b>
            <p className="four-lines">{assessmentNextCheck(item)}</p>
          </div>}
          {!!item.evidence.length&&<details><summary>根拠発言を見る</summary>
            {item.evidence.map((entry,index)=><blockquote key={index}>行{entry.id} {entry.time}「{entry.quote}」</blockquote>)}
          </details>}
        </article>)}
      </div>
    </section>
  </>
}
