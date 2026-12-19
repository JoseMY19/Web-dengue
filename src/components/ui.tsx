import type { ComponentProps, ReactNode } from 'react'

const iconPaths = {
  forward: 'M4 12h15m-6-6 6 6-6 6',
  eye: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  eyeOff: 'm3 3 18 18M15 15a4 4 0 0 1-6-6m1-3 2-.2c6.5 0 10 6.2 10 6.2a15 15 0 0 1-3 3.5M6 6.5A15 15 0 0 0 2 12s3.5 6 10 6c1 0 2-.2 3-.5',
  pin: 'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0ZM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  plus: 'M12 5v14M5 12h14',
  locate: 'M12 3v3m0 12v3M3 12h3m12 0h3m-3 0a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-4 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  external: 'M13 4h7v7m0-7-9 9m8 1v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5',
  check: 'm5 12 4 4L19 6',
  pulse: 'M3 12h4l2-5 4 10 2-5h6',
  hospital: 'M4 21V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v16M2 21h20M12 8v6m-3-3h6M10 21v-3h4v3',
  syringe: 'm18 2 4 4m-6-2 4 4M15 6 6.5 14.5 5 19l4.5-1.5L18 9m-7.5 1.5 3 3M3 21l2-2',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z',
  alert: 'M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z',
  route: 'M3 11 21 3l-8 18-2-8-8-2Z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0',
  mail: 'M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm-1 2 9 6 9-6',
  lock: 'M7 10V7a5 5 0 0 1 10 0v3M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Zm6 5v2',
  logout: 'M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11',
  chart: 'M4 20V10m6 10V4m6 16v-7m5 7H3',
  inbox: 'M3 13h5l1.5 3h5l1.5-3h5M5 5h14l2 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6l2-8Z',
  clock: 'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  refresh: 'M20 11a8 8 0 0 0-14.9-3M4 4v4h4m-4 5a8 8 0 0 0 14.9 3M20 20v-4h-4',
  map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14',
  search: 'm21 21-4.3-4.3M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
}

export type IconName = keyof typeof iconPaths

export function Icon({ name, size = 21, className = 'text-teal' }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={'shrink-0 ' + className}>
      <path d={iconPaths[name]} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

type Variant = { secondary?: boolean; danger?: boolean }

function buttonClasses({ secondary, danger }: Variant, extra = '') {
  const base = 'inline-flex min-h-12 items-center justify-center gap-2.5 rounded-2xl px-4 py-3 text-[15px] font-extrabold transition '
    + 'active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-3 focus-visible:outline-offset-2 '
  const tone = secondary
    ? danger
      ? 'border border-[#F0B7BE] bg-white text-brand-red hover:bg-[#FFF3F4] focus-visible:outline-brand-red'
      : 'border border-[#C3DCDF] bg-white text-teal hover:bg-[#F0F8F7] focus-visible:outline-teal'
    : danger
      ? 'bg-brand-red text-white shadow-[0_4px_12px_rgba(200,16,38,0.25)] hover:bg-[#AD0D20] focus-visible:outline-brand-red'
      : 'bg-teal text-white shadow-raised hover:bg-[#055766] focus-visible:outline-teal'
  return base + tone + ' ' + extra
}

export function Button({ icon, secondary, danger, className, children, ...props }:
  ComponentProps<'button'> & Variant & { icon?: IconName }) {
  return (
    <button type="button" className={buttonClasses({ secondary, danger }, className)} {...props}>
      {icon && <Icon name={icon} size={20} className="" />}
      {children}
    </button>
  )
}

// Enlace con aspecto de botón (llamadas, Google Maps).
export function LinkButton({ icon, secondary, danger, className, children, ...props }:
  ComponentProps<'a'> & Variant & { icon?: IconName }) {
  return (
    <a className={buttonClasses({ secondary, danger }, className)} {...props}>
      {icon && <Icon name={icon} size={20} className="" />}
      {children}
    </a>
  )
}

export function Card({ title, icon, iconClass, aside, flush = false, className = '', children }:
  { title?: string; icon?: IconName; iconClass?: string; aside?: ReactNode; flush?: boolean; className?: string; children?: ReactNode }) {
  return (
    <section className={`rounded-[20px] bg-white shadow-card ${flush ? 'overflow-hidden' : 'flex flex-col gap-3 p-4'} ${className}`}>
      {title && (
        <div className={`flex items-center gap-2.5 ${flush ? 'px-4 pt-4 pb-3' : ''}`}>
          {icon && <Icon name={icon} size={19} className={iconClass} />}
          <h2 className="flex-1 text-[17px] font-extrabold tracking-tight">{title}</h2>
          {aside}
        </div>
      )}
      {children}
    </section>
  )
}

export function PageHeader({ icon, eyebrow, title, subtitle }: { icon: IconName; eyebrow: string; title: string; subtitle?: string }) {
  return (
    <header className="flex flex-col gap-1.5 pt-1.5 pb-1">
      <div className="flex items-center gap-2">
        <span className="grid size-7 place-items-center rounded-[9px] bg-teal"><Icon name={icon} size={17} className="text-white" /></span>
        <span className="text-[13px] font-extrabold tracking-wider text-teal uppercase">{eyebrow}</span>
      </div>
      <h1 className="text-[32px] leading-tight font-black tracking-tight">{title}</h1>
      {subtitle && <p className="text-[15px] leading-relaxed text-muted">{subtitle}</p>}
    </header>
  )
}

export function Checkbox({ checked, onChange, title, detail, danger = false, divider = false }:
  { checked: boolean; onChange: () => void; title: string; detail?: string; danger?: boolean; divider?: boolean }) {
  const tone = danger ? 'border-brand-red bg-brand-red' : 'border-teal bg-teal'
  return (
    <label className={`flex min-h-15 cursor-pointer items-center gap-3.5 px-4 py-3 transition hover:bg-[#EEF5F5]
      ${divider ? 'border-t border-[#C9DADB]' : ''} ${checked ? (danger ? 'bg-[#FFF3F4]' : 'bg-[#F0F8F7]') : ''}`}>
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={onChange} />
      <span className={`grid size-6 shrink-0 place-items-center rounded-[7px] border-2 transition
        peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal
        ${checked ? tone : 'border-[#A9C9CD] bg-white'}`}>
        <span className={`transition duration-200 ${checked ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}>
          <Icon name="check" size={16} className="text-white" />
        </span>
      </span>
      <span className="flex flex-1 flex-col gap-0.5">
        <span className="text-[15.5px] font-bold">{title}</span>
        {detail && <span className="text-[13px] leading-snug text-muted">{detail}</span>}
      </span>
    </label>
  )
}

export function Notice({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="rounded-xl border-l-4 border-brand-red bg-[#FFF1F2] px-3.5 py-3 leading-relaxed text-[#861E34]">
      {children}
    </p>
  )
}

export function Spinner({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label} className="grid place-items-center py-10">
      <span className="size-8 animate-spin rounded-full border-3 border-[#F6CDD2] border-t-brand-red" />
    </div>
  )
}

const stripe = ['bg-brand-red', 'bg-pink', 'bg-amber', 'bg-lime', 'bg-aqua']

export function ColorStripe() {
  return (
    <div className="flex h-1.5" aria-hidden="true">
      {stripe.map(color => <div key={color} className={'flex-1 ' + color} />)}
    </div>
  )
}

export function Motif({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={'pointer-events-none grid w-[70px] rotate-45 grid-cols-2 gap-1 ' + className}>
      {stripe.slice(1).map(color => <div key={color} className={'aspect-square rounded-[5px] ' + color} />)}
    </div>
  )
}

// Logo oficial de la app (copia reducida de assets/logo-alerta-dengue.png de la app móvil, proporción 1199 × 1031).
export function AppLogo({ width = 180, className = '' }: { width?: number; className?: string }) {
  return (
    <img src="/logo-alerta-dengue.png" alt="Alerta Dengue SJL" width={width} height={Math.round(width * 1031 / 1199)}
      className={'shrink-0 object-contain ' + className} />
  )
}

// lurigancho.png mide 430 × 156 px y el dibujo ocupa de la fila 32 a la 131: el marco muestra solo esa franja.
function logoFrame(width: number, margin: number) {
  const k = width / 430
  return {
    frame: { width, height: Math.ceil(99 * k + margin * 2) },
    image: { width, height: 156 * k, top: margin - 32 * k },
  }
}

export function Brand({ size = 'header', showName = true }: { size?: 'header' | 'wide'; showName?: boolean }) {
  const logo = size === 'wide' ? logoFrame(253, 5) : logoFrame(116, 2)
  return (
    <div className="flex min-w-0 items-center gap-2.5" aria-label="San Juan de Lurigancho, Alerta Dengue SJL" role="img">
      <div className="relative shrink-0 overflow-hidden" style={logo.frame}>
        <img src="/lurigancho.png" alt="" className="absolute max-w-none object-contain" style={logo.image} />
      </div>
      {showName && <>
        <div className="h-6.5 w-px bg-line" />
        <span className="truncate text-sm font-black">Alerta Dengue SJL</span>
      </>}
    </div>
  )
}
