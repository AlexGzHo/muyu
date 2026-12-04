import { useState, useRef } from 'react'
import CheckoutDemo from './CheckoutDemo'
import { SparkleIcon, SproutStageIcon, PlayIcon, HeartIcon } from './svg/Icons'
import { PetRenderer } from './svg/PetIllustrations'

/** A parent-facing concept preview only: no payment, tracking, or entitlement. */
export default function PremiumPreview() {
  const [expanded, setExpanded] = useState(false)
  const [checkout, setCheckout] = useState(false)
  const subscribeRef = useRef<HTMLButtonElement>(null)
  const closeCheckout = () => { setCheckout(false); requestAnimationFrame(() => subscribeRef.current?.focus()) }
  return (
    <section className="premium-preview" aria-label="Muyu Premium">
      <button
        type="button"
        className="premium-toggle"
        aria-expanded={expanded}
        aria-controls="muyu-premium-benefits"
        onClick={() => setExpanded(value => !value)}
      >
        <span className="premium-emblem" aria-hidden="true"><SparkleIcon size={26}/></span>
        <span className="premium-toggle-label"><strong>Muyu Premium</strong><small>Próximamente · Para familias</small></span>
        <span className="premium-chevron" aria-hidden="true">{expanded ? '−' : '+'}</span>
      </button>
      {expanded && (
        <div className="premium-details" id="muyu-premium-benefits">
          <div className="premium-hero">
            <svg className="premium-leaf-art" viewBox="0 0 400 126" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <path d="M0 126V25Q45 11 75 58Q119 16 151 53Q215 15 257 52Q317 15 360 52L400 26V126Z" fill="#376951"/>
              <path d="M0 126V68Q33 54 57 100Q87 51 117 92L95 126ZM400 126V68Q365 52 343 99Q316 57 285 90L308 126Z" fill="#68955e"/>
              <g fill="#e1bc74" opacity=".85"><circle cx="33" cy="38" r="4"/><circle cx="350" cy="30" r="3"/><circle cx="300" cy="69" r="3"/><circle cx="92" cy="43" r="2"/></g>
            </svg>
            <div className="premium-hero-copy">
              <span className="premium-kicker">UN BOSQUE POR DESCUBRIR</span>
              <h3>Más aventuras,<br/>más aprendizaje.</h3>
              <span className="premium-hero-note">Inspirado en nuestra Amazonía</span>
            </div>
            <div className="premium-hero-pets" aria-hidden="true">
              <PetRenderer id="toucan" stage="young" size={100}/>
              <PetRenderer id="monkey" stage="sprout" size={100}/>
            </div>
          </div>
          <p className="premium-plan-label">Contenido previsto</p>
          <ul className="premium-benefits">
            <li><HeartIcon size={27}/><span><strong>Más mascotas</strong><small>Nuevos amigos amazónicos</small></span></li>
            <li><PlayIcon size={27}/><span><strong>Más lecciones</strong><small>Juegos y aventuras educativas</small></span></li>
            <li><SproutStageIcon size={27} active={true}/><span><strong>Más sorpresas</strong><small>Accesorios y colecciones nuevas</small></span></li>
          </ul>
          <div className="premium-price">
            <span className="premium-price-label">Suscripción mensual prevista</span>
            <div className="premium-price-value"><span>S/</span> <strong>9.90</strong><small>/ mes</small></div>
            <button ref={subscribeRef} type="button" className="premium-subscribe" onClick={() => setCheckout(true)}>Suscribirse · demo</button>
          </div>
          <p className="premium-disclaimer">Vista previa del plan. Todavía no se realizan cobros. Las actividades actuales seguirán siendo gratuitas.</p>
          {checkout && <CheckoutDemo onClose={closeCheckout} />}
        </div>
      )}
    </section>
  )
}
