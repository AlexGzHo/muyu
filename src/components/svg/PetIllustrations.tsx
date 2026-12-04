import type { SVGProps } from 'react'
import type { GrowthStage, PetId, PetReaction, EquippedAccessories } from '../../game/types'
import { AccessoryLayer } from './PetAccessories'

export interface PetIllustrationProps extends Omit<SVGProps<SVGSVGElement>, 'id'> {
  id?: PetId
  stage?: GrowthStage
  reaction?: PetReaction
  size?: number | string
  className?: string
  equippedAccessories?: EquippedAccessories | null
}

// Original flat, outlined storybook characters. Common anatomy anchors keep clothing aligned.
const scaleForStage: Record<GrowthStage, number> = { baby: .62, sprout: .79, young: .94, adult: 1.08 }
const anatomy = {
  monkey: [
    {body:'#bc906c',face:'#f7d6b2',head:1.12,bodyX:.82,bodyY:.83,limb:.82},
    {body:'#b48258',face:'#f2ce9e',head:1.04,bodyX:.94,bodyY:.96,limb:.96},
    {body:'#9e6c44',face:'#edc08e',head:.94,bodyX:1.09,bodyY:1.04,limb:1.08},
    {body:'#865b3d',face:'#e5b885',head:.88,bodyX:1.20,bodyY:1.12,limb:1.12}
  ],
  turtle: [
    {body:'#b5d494',shell:'#87ae70',head:1.11,bodyX:.83,bodyY:.85,limb:.85},
    {body:'#a4c980',shell:'#729d5c',head:1.03,bodyX:.97,bodyY:.96,limb:.95},
    {body:'#89b66e',shell:'#538b58',head:.95,bodyX:1.05,bodyY:1.06,limb:1.06},
    {body:'#78a769',shell:'#3f704b',head:.88,bodyX:1.13,bodyY:1.12,limb:1.12}
  ],
  toucan: [
    {body:'#698486',wing:'#8da4a0',beak:'#f3c77a',head:1.1,bodyX:.82,bodyY:.83,limb:.86},
    {body:'#476a70',wing:'#6b8b89',beak:'#f2ba55',head:1.02,bodyX:.96,bodyY:.97,limb:.97},
    {body:'#354f59',wing:'#527777',beak:'#f3ad39',head:.94,bodyX:1.06,bodyY:1.07,limb:1.06},
    {body:'#233e48',wing:'#426b6d',beak:'#efa52d',head:.89,bodyX:1.15,bodyY:1.14,limb:1.12}
  ]
} as const
const stretch=(x:number,y:number,sx:number,sy=sx)=>`translate(${x} ${y}) scale(${sx} ${sy}) translate(${-x} ${-y})`

const stageDetail: Record<GrowthStage, number> = { baby: 0, sprout: 1, young: 2, adult: 3 }
function Eye({ x, y, closed = false }: { x: number; y: number; closed?: boolean }) {
  return <g transform={`translate(${x} ${y})`}>
    <g className={closed ? 'muyu-eye-closed' : 'muyu-eye'}>
      <ellipse rx="9" ry="12" fill="#fff9e7"/>
      <ellipse rx="5.2" ry="8" cx="1.5" cy="1" fill="#273e39"/>
      <circle cx="3" cy="-2.5" r="2" fill="#fff"/>
    </g>
    <path className="muyu-closed-eye" d="M-7 2Q0 -4 7 2" fill="none" stroke="#35423a" strokeWidth="3" strokeLinecap="round"/>
  </g>
}
function Smile({ x, y, eating }: { x: number; y: number; eating: boolean }) {
  return <g transform={`translate(${x} ${y})`}>
    {eating ? <g className="muyu-chew"><ellipse rx="9" ry="7" fill="#70433d"/><path d="M-5 3Q0 -1 5 3" fill="#ed9c83"/></g> : <path d="M-8 -2Q0 8 8 -2" fill="none" stroke="#5a4139" strokeWidth="3" strokeLinecap="round"/>}
  </g>
}
const CharacterIllustration = ({ id='monkey', stage='baby', reaction='none', size=200, className='', equippedAccessories, ...props }: PetIllustrationProps) => {
  const n=stageDetail[stage], factor=scaleForStage[stage]
  const monkey=anatomy.monkey[n], turtle=anatomy.turtle[n], toucan=anatomy.toucan[n]
  const profile=anatomy[id][n]
  const headOrigin=id==='monkey'?[100,105]:id==='turtle'?[134,105]:[100,100]
  const headTransform=stretch(headOrigin[0],headOrigin[1],profile.head)
  const happy=reaction==='happy'||reaction==='tap'
  const loving=reaction==='pet'||reaction==='petting'
  const eating=reaction==='feed'||reaction==='eating'
  const acc=equippedAccessories
  const outline={stroke:'#39453b',strokeWidth:3,strokeLinecap:'round' as const,strokeLinejoin:'round' as const}
  return <svg {...props} viewBox="0 0 200 200" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg"
    className={`pet-character-svg muyu-character pet-${id} pet-${stage} pet-react-${reaction} ${className}`}
    data-pet={id} data-stage={stage} aria-label={`${id} en etapa ${stage}`}>
    <ellipse cx="100" cy="180" rx={46*factor} ry="7" fill="#345b43" opacity=".17"/>
    <g transform={`translate(100 176) scale(${factor}) translate(-100 -176)`}>
      <g className="muyu-character-motion">
        {acc?.back && <AccessoryLayer accessoryId={acc.back} petId={id} stage={stage}/>}
        {id==='monkey' && <>
          <path className="muyu-tail" d={n===0?"M131 145Q155 155 157 134":n===1?"M131 145Q173 159 170 130Q165 117 155 122":n===2?"M131 145Q173 159 173 122Q174 101 156 108Q145 114 155 123":"M131 145Q176 159 176 118Q175 91 155 98Q136 108 151 124"} stroke={monkey.body} strokeWidth={10+n} strokeLinecap="round" fill="none"/>
          <path d="M69 148Q55 164 67 173H91L99 154M112 152L121 174H144Q151 161 133 147" fill={monkey.body} {...outline}/>
          <ellipse cx="101" cy="129" rx={34*monkey.bodyX} ry={39*monkey.bodyY} fill={monkey.body} {...outline}/>
          <ellipse cx="102" cy="135" rx={23*monkey.bodyX} ry={26*monkey.bodyY} fill={monkey.face}/>
          <g className="muyu-limb"><path d="M73 115Q50 127 54 145Q59 155 70 145L84 124" fill={monkey.body} {...outline}/></g>
          <path className="muyu-limb-right" d="M129 115Q151 126 148 145Q141 154 132 145L119 125" fill={monkey.body} {...outline}/>
          <g transform={headTransform}><circle cx="53" cy="73" r="20" fill={monkey.body} {...outline}/><circle cx="53" cy="73" r="11" fill="#edba99"/>
          <circle cx="147" cy="73" r="20" fill={monkey.body} {...outline}/><circle cx="147" cy="73" r="11" fill="#edba99"/>
          <path d="M52 75Q50 35 90 31Q96 20 110 31Q139 32 149 61Q160 110 103 118Q49 113 52 75" fill={monkey.body} {...outline}/>
          <path d="M63 77Q63 51 85 53Q100 53 102 66Q113 47 134 55Q149 65 139 90Q134 109 101 110Q70 109 63 77" fill={monkey.face}/>
          <Eye x={82} y={74} closed={loving}/><Eye x={120} y={74} closed={loving}/>
          <ellipse cx="101" cy="88" rx="6" ry="4" fill="#815142"/><Smile x={101} y={99} eating={eating}/>
          <ellipse cx="70" cy="90" rx="7" ry="4" fill="#e49d88"/><ellipse cx="132" cy="90" rx="7" ry="4" fill="#e49d88"/>
          {n>=1 && <path d={n===1?"M90 39Q96 31 103 40":n===2?"M79 42Q89 28 98 39M103 38Q115 29 124 42":"M70 50Q77 32 89 40Q95 20 105 38Q120 28 132 49"} stroke="#704b34" strokeWidth={3+n*.5} strokeLinecap="round" fill="none"/>}{n===3&&<><path d="M64 78Q62 96 81 106M139 78Q143 95 124 106" stroke="#e7b984" strokeWidth="6" strokeLinecap="round"/><path d="M91 113Q101 120 111 113" fill="#b9875d"/></>}</g>{n>=2&&<path d="M81 125Q101 136 121 125" stroke="#f0c895" strokeWidth="3" fill="none" strokeLinecap="round"/>}
        </>}
        {id==='turtle' && <>
          <path className="muyu-tail" d="M48 144Q32 138 24 150L47 158" fill="#83ab67" {...outline}/>
          <path className="muyu-limb" d="M52 146Q38 157 43 174H68L78 151" fill={turtle.body} {...outline}/>
          <path className="muyu-limb-right" d="M116 147Q108 163 119 174H144L140 149" fill={turtle.body} {...outline}/>
          <ellipse cx="90" cy="131" rx={54*turtle.bodyX} ry={38*turtle.bodyY} fill={turtle.shell} {...outline}/>
          <g transform={stretch(90,137,turtle.bodyX,turtle.bodyY)}><path d="M41 127Q48 91 91 92Q133 92 144 131Q95 149 41 127" fill={turtle.shell} {...outline}/>
          <path d="M91 94L70 111L80 132L103 135L117 113Z M41 127L70 111M103 135L116 146M117 113L138 112" fill="none" stroke="#d7b86b" strokeWidth="3.2" strokeLinejoin="round"/>{n>=2&&<path d="M55 119L70 111M103 135L121 135M82 108L91 100M116 117L129 124" stroke="#e3cb89" strokeWidth="2.5" strokeLinecap="round"/>}{n===3&&<path d="M91 99L80 112L88 126L102 128L111 113Z" fill="#c6b46c" stroke="#e5d196" strokeWidth="2"/>}</g>
          <path d="M105 117Q107 92 119 86L148 100L143 137" fill={turtle.body} {...outline}/>
          <g transform={headTransform}><path d="M96 69Q102 37 130 37Q165 38 169 75Q175 105 144 116Q109 118 96 91Z" fill={turtle.body} {...outline}/>
          <path d="M110 94Q132 106 158 91Q158 113 135 113Q116 112 110 94" fill="#d6dda0"/>
          <Eye x={118} y={73} closed={loving}/><Eye x={147} y={71} closed={loving}/>
          <Smile x={136} y={96} eating={eating}/><ellipse cx="108" cy="89" rx="5" ry="3" fill="#e2a17e"/>
          {n>=1 && <path d="M118 48L123 44M131 47L136 44M143 48L148 46" stroke="#65965c" strokeWidth="3" strokeLinecap="round"/>}
          {n===3&&<path d="M111 52Q133 35 154 53" stroke="#d0e4ab" strokeWidth="4" fill="none" strokeLinecap="round"/>}</g>{n>=3 && <path d="M54 137L66 141M82 143L96 144" stroke="#d9c37c" strokeWidth="3" strokeLinecap="round"/>}
        </>}
        {id==='toucan' && <>
          <path className="muyu-tail" d="M68 140L39 165Q45 176 58 173L90 151" fill={toucan.body} {...outline}/>
          <path d="M82 153L79 171L69 175M112 153L117 171L130 175" stroke="#c17a3c" strokeWidth="8" strokeLinecap="round"/>
          <ellipse cx="91" cy="121" rx={39*toucan.bodyX} ry={44*toucan.bodyY} fill={toucan.body} {...outline}/>
          <path d="M92 98Q137 99 129 143Q122 164 100 163Q74 150 81 115" fill="#fff2ce"/>
          <g className="muyu-limb"><path d="M78 111Q44 103 48 135Q57 154 84 142Q92 129 78 111" fill={toucan.wing} {...outline}/><path d="M56 128Q68 140 79 133" stroke="#34534e" strokeWidth="3" strokeLinecap="round"/></g>
          <g transform={headTransform}><path d="M50 67Q53 33 83 31Q114 27 132 51Q146 81 121 105Q92 122 64 104Q46 92 50 67" fill={toucan.body} {...outline}/>
          <path d="M80 59Q99 47 117 59Q130 71 118 94Q104 105 88 95Q76 83 80 59" fill="#fff2ce"/>
          <Eye x={102} y={73} closed={loving}/>
          <g className={eating?'muyu-beak muyu-chew':'muyu-beak'}><path d={n===0?"M120 67Q144 53 158 67Q167 77 155 87L119 89Z":n===1?"M120 64Q154 45 174 64Q183 76 171 90L119 89Z":n===2?"M120 64Q154 42 181 62Q193 76 175 91L119 89Z":"M120 64Q156 37 187 60Q200 76 177 94L119 89Z"} fill={toucan.beak} {...outline}/>{n>0&&<path d="M158 57Q180 56 185 73Q181 82 173 86L160 79Z" fill="#cf7247"/>}{n===3&&<path d="M138 58Q147 52 157 51L159 79L146 80Z" fill="#8fb56d"/>}<path d={n===0?"M123 81Q140 82 157 77":"M123 81Q149 82 177 77"} stroke="#8d6036" strokeWidth="3" strokeLinecap="round"/></g>
          {n>=1 && <path d="M64 44Q66 30 77 24M73 41Q80 28 91 25" stroke="#527777" strokeWidth="4" strokeLinecap="round"/>}
          {n===3&&<path d="M60 44Q62 19 76 27Q85 8 97 27Q108 20 114 40" fill={toucan.wing} {...outline}/>}</g>{n>=2 && <path d="M60 127Q68 130 75 124" stroke="#e3b958" strokeWidth="3" strokeLinecap="round"/>}{n===3&&<path d="M57 134Q65 144 78 137M91 152Q102 161 112 153" stroke="#e3b958" strokeWidth="3" fill="none" strokeLinecap="round"/>}
        </>}
        {acc?.neck && <AccessoryLayer accessoryId={acc.neck} petId={id} stage={stage}/>}
        <g transform={headTransform}>{acc?.face && <AccessoryLayer accessoryId={acc.face} petId={id} stage={stage}/>}
        {acc?.head && <AccessoryLayer accessoryId={acc.head} petId={id} stage={stage}/>}</g>
      </g>
    </g>
    {loving && <g className="muyu-affection" fill="#e78b82"><path d="M25 50C14 32 35 26 41 40C53 23 70 39 41 64Z"/><path d="M153 34C145 20 162 14 169 25C180 14 190 29 169 45Z"/></g>}
    {happy && <g className="muyu-affection" fill="#f5bd4f"><path d="M28 37l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z"/><path d="M164 23l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/></g>}
    {eating && <g className="muyu-affection" fill="#d98a46"><circle cx="150" cy="107" r="3"/><circle cx="161" cy="115" r="4"/><circle cx="147" cy="120" r="2"/></g>}
  </svg>
}
export const MonkeyIllustration = (props: PetIllustrationProps) => <CharacterIllustration {...props} id="monkey"/>
export const TurtleIllustration = (props: PetIllustrationProps) => <CharacterIllustration {...props} id="turtle"/>
export const ToucanIllustration = (props: PetIllustrationProps) => <CharacterIllustration {...props} id="toucan"/>
export const PetRenderer = (props: PetIllustrationProps & { id: PetId }) => <CharacterIllustration {...props}/>
