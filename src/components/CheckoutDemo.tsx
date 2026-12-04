import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

type Method = 'card' | 'paypal'
export default function CheckoutDemo({ onClose }: { onClose: () => void }) {
  const [method, setMethod] = useState<Method>('card')
  const [complete, setComplete] = useState(false)
  const dialogRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const closeRef = useRef(onClose)
  useEffect(() => { closeRef.current = onClose }, [onClose])
  useEffect(() => {
    headingRef.current?.focus()
    // Keep the enclosing adult dialog from handling Escape/Tab while checkout is open.
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault(); event.stopImmediatePropagation(); closeRef.current(); return
      }
      if (event.key !== 'Tab') return
      const buttons = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled])') ?? [])
      if (!buttons.length) return
      const first = buttons[0], last = buttons[buttons.length - 1]
      if (!dialogRef.current?.contains(document.activeElement) || document.activeElement === headingRef.current) {
        event.preventDefault(); (event.shiftKey ? last : first).focus()
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus()
      }
      event.stopImmediatePropagation()
    }
    document.addEventListener('keydown', handleKey, true)
    return () => document.removeEventListener('keydown', handleKey, true)
  }, [])
  useEffect(() => { if (complete) headingRef.current?.focus() }, [complete])
  return createPortal(
    <div className="checkout-demo-overlay" role="dialog" aria-modal="true" aria-label="Pasarela de demostración" ref={dialogRef}>
      <div className="checkout-demo-shell">
        <header className="checkout-demo-top">
          <div className="checkout-demo-brand"><span className="checkout-brand-mark" aria-hidden="true">M</span><span><strong>Muyu</strong><small>Crece Conmigo</small></span></div>
          <button type="button" className="checkout-close" onClick={onClose} aria-label="Cerrar pasarela">×</button>
        </header>
        <div className="checkout-demo-notice" role="note"><strong>Modo demostración</strong><span>Sin cobros, sin datos reales y sin conexión con servicios de pago.</span></div>
        {complete ? (
          <div className="checkout-demo-success">
            <div className="checkout-success-icon" aria-hidden="true">✓</div>
            <h2 ref={headingRef} tabIndex={-1}>Simulación completada</h2>
            <p>Has recorrido el proceso de suscripción de Muyu Premium.</p>
            <dl className="checkout-demo-receipt"><div><dt>Plan</dt><dd>Premium mensual</dd></div><div><dt>Método de prueba</dt><dd>{method === 'card' ? 'Tarjeta' : 'PayPal'}</dd></div><div><dt>Importe simulado</dt><dd>S/ 9.90</dd></div><div><dt>Cobro real</dt><dd>S/ 0.00</dd></div></dl>
            <p className="checkout-demo-small">No se ha creado una suscripción real ni desbloqueado contenido adicional.</p>
            <button type="button" className="checkout-pay" onClick={onClose}>Volver a Muyu</button>
          </div>
        ) : (
          <div className="checkout-demo-grid">
            <section className="checkout-order" aria-label="Resumen del plan">
              <span className="checkout-eyebrow">TU SUSCRIPCIÓN</span>
              <h2 ref={headingRef} tabIndex={-1}>Muyu Premium</h2>
              <div className="checkout-amount"><strong>S/ 9.90</strong><span>/ mes</span></div>
              <p>Más mascotas, lecciones y aventuras educativas.</p>
              <dl className="checkout-summary"><div><dt>Plan mensual</dt><dd>S/ 9.90</dd></div><div className="checkout-total"><dt>Total simulado</dt><dd>S/ 9.90</dd></div></dl>
              <p className="checkout-demo-small">Moneda: PEN · Precio previsto. La renovación mensual es solo ilustrativa.</p>
            </section>
            <section className="checkout-payment" aria-label="Método de pago de prueba">
              <h3>Método de pago</h3>
              <fieldset className="checkout-methods">
                <legend className="checkout-visually-hidden">Elige un método de demostración</legend>
                <label className={method === 'card' ? 'checkout-method selected' : 'checkout-method'}>
                  <input type="radio" name="checkout-method-demo" value="card" checked={method === 'card'} onChange={() => setMethod('card')}/>
                  <span className="checkout-card-icon" aria-hidden="true"><svg viewBox="0 0 32 23" width="32" height="23"><rect x="1" y="1" width="30" height="21" rx="4" fill="none" stroke="currentColor" strokeWidth="2"/><path d="M2 7H30M6 16H14" stroke="currentColor" strokeWidth="2"/></svg></span>
                  <span><strong>Tarjeta de crédito o débito</strong><small>Visa · Mastercard · Demo</small></span>
                </label>
                <label className={method === 'paypal' ? 'checkout-method selected' : 'checkout-method'}>
                  <input type="radio" name="checkout-method-demo" value="paypal" checked={method === 'paypal'} onChange={() => setMethod('paypal')}/>
                  <span className="checkout-paypal-text" aria-hidden="true">P</span>
                  <span><strong>PayPal</strong><small>Cuenta de prueba ilustrativa</small></span>
                </label>
              </fieldset>
              {method === 'card' ? (
                <div className="checkout-sample-card" aria-label="Tarjeta ficticia, no editable">
                  <span className="checkout-eyebrow">TARJETA DE DEMOSTRACIÓN</span>
                  <strong>•••• •••• •••• 0000</strong>
                  <span className="checkout-demo-small">Datos ficticios fijos · No introduzcas números reales.</span>
                </div>
              ) : (
                <div className="checkout-sample-card"><span className="checkout-eyebrow">CUENTA DE DEMOSTRACIÓN</span><strong>Usuario de prueba</strong><span className="checkout-demo-small">No requiere iniciar sesión en PayPal.</span></div>
              )}
              <button className="checkout-pay" type="button" onClick={() => setComplete(true)}>Simular pago de S/ 9.90</button>
              <p className="checkout-demo-small checkout-privacy">No se recopilan datos personales ni de pago.</p>
              <button type="button" className="checkout-back" onClick={onClose}>Cancelar y volver</button>
            </section>
          </div>
        )}
      </div>
    </div>, document.body
  )
}
