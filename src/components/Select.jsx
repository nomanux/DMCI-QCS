import { Children, isValidElement, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

/**
 * Dropdown styled like the DMCI Homes Sales app (dmci-sales.vercel.app): white rounded list with a soft
 * shadow, light-grey hover, chevron that flips when open. A drop-in replacement for <select>: it takes
 * the same <option> / <optgroup> children and value / defaultValue / onChange / disabled props, and
 * calls onChange with { target: { value } }.
 */
const flatten = children => {
  const out = []
  Children.forEach(children, ch => {
    if (!isValidElement(ch)) return
    if (ch.type === 'optgroup') Children.forEach(ch.props.children, o => isValidElement(o) && out.push(o))
    else if (ch.type === 'option') out.push(ch)
  })
  return out.map(o => {
    const label = Children.toArray(o.props.children).join('')
    return { value: o.props.value !== undefined ? String(o.props.value) : label, label, disabled: !!o.props.disabled }
  })
}

export default function Select({ value, defaultValue, onChange, children, disabled, className = 'in', style, ...rest }) {
  const opts = flatten(children)
  const controlled = value !== undefined
  const [inner, setInner] = useState(defaultValue !== undefined ? String(defaultValue) : (opts[0] || {}).value)
  const cur = controlled ? String(value) : inner
  const sel = opts.find(o => o.value === cur) || opts[0] || { label: '' }
  const [open, setOpen] = useState(false)
  const [hi, setHi] = useState(-1)
  const [pos, setPos] = useState(null)
  const btn = useRef(null)
  const list = useRef(null)

  const place = () => {
    const r = btn.current.getBoundingClientRect()
    const h = Math.min(280, opts.length * 36 + 8)
    const below = window.innerHeight - r.bottom - 8
    const up = below < h && r.top > below
    setPos({ left: r.left, width: Math.max(r.width, 160), ...(up ? { bottom: window.innerHeight - r.top + 4 } : { top: r.bottom + 4 }), maxHeight: up ? Math.min(280, r.top - 8) : Math.min(280, below) })
  }
  useEffect(() => { if (open) place() }, [open])
  useEffect(() => {
    if (!open) return
    setHi(Math.max(0, opts.findIndex(o => o.value === cur)))
    const down = e => { if (!btn.current.contains(e.target) && !(list.current && list.current.contains(e.target))) setOpen(false) }
    const scroll = e => { if (!(list.current && list.current.contains(e.target))) setOpen(false) }
    document.addEventListener('mousedown', down)
    window.addEventListener('scroll', scroll, true)
    window.addEventListener('resize', () => setOpen(false), { once: true })
    return () => { document.removeEventListener('mousedown', down); window.removeEventListener('scroll', scroll, true) }
  }, [open])
  useEffect(() => {
    if (open && list.current && hi >= 0) { const el = list.current.children[hi]; el && el.scrollIntoView({ block: 'nearest' }) }
  }, [hi, open])

  const choose = o => {
    if (o.disabled) return
    if (!controlled) setInner(o.value)
    setOpen(false)
    btn.current.focus()
    if (onChange && o.value !== cur) onChange({ target: { value: o.value }, currentTarget: { value: o.value } })
  }
  const key = e => {
    if (disabled) return
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!open) return setOpen(true)
      setHi(h => Math.min(opts.length - 1, Math.max(0, h + (e.key === 'ArrowDown' ? 1 : -1))))
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      open && hi >= 0 ? choose(opts[hi]) : setOpen(true)
    } else if (e.key === 'Escape' || e.key === 'Tab') setOpen(false)
  }

  return (
    <>
      <button type="button" ref={btn} className={`${className} sel-btn ${open ? 'open' : ''}`} style={style} disabled={disabled}
        aria-haspopup="listbox" aria-expanded={open} onClick={() => !disabled && setOpen(o => !o)} onKeyDown={key} {...rest}>
        <span className="sel-val">{sel.label}</span>
        <svg className="sel-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      {open && pos && createPortal(
        <div ref={list} role="listbox" className="sel-list" style={{ left: pos.left, top: pos.top, bottom: pos.bottom, width: pos.width, maxHeight: pos.maxHeight }}>
          {opts.map((o, i) => (
            <div key={o.value + i} role="option" aria-selected={o.value === cur} aria-disabled={o.disabled}
              className={`sel-opt ${i === hi ? 'hi' : ''} ${o.value === cur ? 'on' : ''} ${o.disabled ? 'dis' : ''}`}
              onMouseEnter={() => setHi(i)} onMouseDown={e => e.preventDefault()} onClick={() => choose(o)}>{o.label}</div>
          ))}
        </div>, document.body)}
    </>
  )
}
