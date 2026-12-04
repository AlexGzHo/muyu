import type { SVGProps } from 'react'

export const TropicalSun = ({ className = '', ...props }: SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 120 120"
    width="100"
    height="100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    {...props}
  >
    {/* Rayos suaves */}
    <g stroke="#FFD166" strokeWidth="6" strokeLinecap="round" opacity="0.8">
      <line x1="60" y1="10" x2="60" y2="22" />
      <line x1="60" y1="98" x2="60" y2="110" />
      <line x1="10" y1="60" x2="22" y2="60" />
      <line x1="98" y1="60" x2="110" y2="60" />
      <line x1="25" y1="25" x2="33" y2="33" />
      <line x1="87" y1="87" x2="95" y2="95" />
      <line x1="25" y1="95" x2="33" y2="87" />
      <line x1="87" y1="33" x2="95" y2="25" />
    </g>
    {/* Disco solar cálido */}
    <circle cx="60" cy="60" r="34" fill="#FFC043" />
    <circle cx="60" cy="60" r="30" fill="#FFE066" />
    {/* Carita sonriente amable */}
    <circle cx="50" cy="55" r="3.5" fill="#8B5A2B" />
    <circle cx="70" cy="55" r="3.5" fill="#8B5A2B" />
    <circle cx="46" cy="62" r="3" fill="#FF9E7D" opacity="0.7" />
    <circle cx="74" cy="62" r="3" fill="#FF9E7D" opacity="0.7" />
    <path
      d="M52 66C55 70 65 70 68 66"
      stroke="#8B5A2B"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
)

export const TropicalHills = ({ className = '', ...props }: SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 1000 240"
    preserveAspectRatio="none"
    width="100%"
    height="100%"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    {...props}
  >
    {/* Colina trasera */}
    <path
      d="M0 120C180 80 340 160 520 110C700 60 840 130 1000 90V240H0V120Z"
      fill="#A8E6CF"
      opacity="0.6"
    />
    {/* Colina intermedia */}
    <path
      d="M0 150C220 110 400 190 620 140C800 100 900 170 1000 140V240H0V150Z"
      fill="#85DDAF"
      opacity="0.8"
    />
    {/* Colina delantera pradera suave */}
    <path
      d="M0 180C260 140 480 210 740 170C880 150 950 180 1000 175V240H0V180Z"
      fill="#6EC6A0"
    />
    {/* Flores silvestres estilizadas */}
    <circle cx="120" cy="205" r="5" fill="#FFD166" />
    <circle cx="120" cy="205" r="2.5" fill="#FF8C42" />
    <circle cx="340" cy="215" r="6" fill="#FF8C42" />
    <circle cx="340" cy="215" r="3" fill="#FFE066" />
    <circle cx="780" cy="210" r="5.5" fill="#FF70A6" />
    <circle cx="780" cy="210" r="2.5" fill="#FFE066" />
    <circle cx="910" cy="218" r="4.5" fill="#FFD166" />
  </svg>
)

export const JungleCanopy = ({ className = '', ...props }: SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 1000 140"
    preserveAspectRatio="none"
    width="100%"
    height="100%"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    {...props}
  >
    {/* Hojas grandes de palma superior izquierda */}
    <path
      d="M-40 -20C40 30 120 70 200 40C160 80 80 90 -40 70V-20Z"
      fill="#4E9F76"
      opacity="0.75"
    />
    <path
      d="M-20 -40C80 20 180 30 260 -10C210 40 120 60 -20 20V-40Z"
      fill="#5FB88A"
      opacity="0.85"
    />
    {/* Hojas superiores derecha */}
    <path
      d="M1040 -20C960 30 880 70 800 40C840 80 920 90 1040 70V-20Z"
      fill="#4E9F76"
      opacity="0.75"
    />
    <path
      d="M1020 -40C920 20 820 30 740 -10C790 40 880 60 1020 20V-40Z"
      fill="#5FB88A"
      opacity="0.85"
    />
  </svg>
)

// Original, restrained picture-book landscapes. Illustration never accepts input.
export const DeepForestBackdrop = ({ className='', ...props }: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 420 820" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <rect width="420" height="820" fill="#e5edcb"/>
    <circle cx="321" cy="175" r="65" fill="#f8dfa1"/>
    <path d="M0 400Q61 268 143 338Q203 234 278 342Q351 250 420 357V820H0Z" fill="#bdcfa1"/>
    <path d="M0 457Q75 365 151 435Q234 349 309 411Q370 347 420 408V820H0Z" fill="#99b887"/>
    <path d="M0 536Q107 473 210 506Q312 453 420 508V820H0Z" fill="#85a775"/>
    <path d="M190 820Q301 728 242 655Q187 598 216 515Q157 555 177 625Q204 717 78 820Z" fill="#d9c794"/>
    <path d="M0 0H31Q51 160 31 326Q18 470 51 570L12 618H0Z" fill="#89694a"/>
    <path d="M420 0H389Q366 190 394 350Q405 490 364 568L407 615H420Z" fill="#89694a"/>
    <path d="M0 0H420V54Q374 88 333 57Q312 105 254 64Q222 109 177 73Q131 117 104 62Q53 105 0 61Z" fill="#416f50"/>
    <g fill="#64955c"><path d="M0 115Q72 62 110 133Q47 154 0 115"/><path d="M420 105Q356 51 314 123Q375 157 420 105"/><path d="M0 439Q56 396 78 474Q37 495 0 439"/><path d="M420 432Q360 392 342 472Q384 485 420 432"/></g>
    <g fill="none" stroke="#567f50" strokeWidth="2"><path d="M0 115L94 132M420 105L326 125M0 439L65 465M420 432L351 465"/></g>
    <g fill="#527c4f"><path d="M0 788Q12 713 37 735L46 788Q58 712 92 722Q79 771 56 820H0Z"/><path d="M420 786Q402 708 376 738L367 791Q354 710 325 726Q342 782 365 820H420Z"/></g>
    <g className="muyu-ambient" fill="#f5cc68"><circle cx="57" cy="315" r="3"/><circle cx="360" cy="337" r="3"/><circle cx="82" cy="560" r="3"/><circle cx="334" cy="604" r="3"/></g>
    <g fill="#b6c888"><ellipse cx="83" cy="651" rx="17" ry="6"/><ellipse cx="312" cy="696" rx="23" ry="7"/><ellipse cx="117" cy="758" rx="10" ry="4"/></g>
  </svg>
)
const sceneColors = {
  counting: ['#f5e8c9','#d9d7a5','#c4c995','#819b65'],
  patterns: ['#f4e7d3','#e6d0aa','#ccb483','#ad9469'],
  plant: ['#e4edce','#d6dcb1','#b9cd93','#87a76d'],
  habitats: ['#e1efe2','#cde0b8','#b5cfa7','#79a38c'],
  listening: ['#f6e9c7','#e4d7a8','#cfcb91','#a4ac70'],
  stories: ['#eee6ef','#dedbe9','#c3c5da','#9fa7c8'],
  shadows: ['#e0edf0','#cbdfe0','#adcbd0','#7f9faa']
} as const
export const ActivityLandscape = ({kind}: {kind:keyof typeof sceneColors}) => {
  const [sky,hills,ground,leaf]=sceneColors[kind]
  return <svg aria-hidden="true" viewBox="0 0 420 820" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <rect width="420" height="820" fill={sky}/>
    <path d="M0 398Q74 310 155 374Q255 305 420 382V820H0Z" fill={hills}/>
    <path d="M0 582Q130 514 242 563Q350 491 420 553V820H0Z" fill={ground}/>
    <path d="M0 733Q94 699 192 739Q318 695 420 726V820H0Z" fill={hills}/>
    <g fill={leaf} opacity=".63">
      <path d="M0 313Q40 263 66 312Q25 343 0 313Z"/>
      <path d="M420 305Q371 252 350 304Q387 330 420 305Z"/>
      <path d="M0 820V690Q29 682 33 748Q66 690 92 713Q73 772 49 820Z"/>
      <path d="M420 820V686Q391 684 387 748Q353 690 328 712Q350 779 371 820Z"/>
    </g>
    <g stroke={leaf} strokeWidth="3" strokeLinecap="round" opacity=".4"><path d="M0 314L49 305M420 305L371 297"/><path d="M24 796L24 727M48 799L75 736M396 796L397 727M371 800L345 736"/></g>
    {kind==='plant'&&<g fill={leaf} opacity=".6"><path d="M0 614Q40 574 74 603Q46 639 0 632Z"/><path d="M420 600Q383 559 348 593Q373 629 420 625Z"/></g>}
    {kind==='habitats'&&<path d="M326 582Q384 616 348 684Q319 741 403 820H420V550Z" fill="#9bc8c8" opacity=".7"/>}
    {kind==='stories'&&<g fill="#f9eac5"><path d="M41 627l5 10 11 3-11 4-5 10-4-10-10-4 10-3Z"/><path d="M376 570l4 8 8 3-8 3-4 8-4-8-8-3 8-3Z"/></g>}
    <g className="muyu-ambient" fill="#f7d988"><circle cx="39" cy="460" r="3"/><circle cx="381" cy="487" r="3"/><circle cx="83" cy="762" r="3"/></g>
  </svg>
}
