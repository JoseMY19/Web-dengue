import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { login, register, type User } from './api'
import { AppLogo, Button, Icon, Motif, Notice, type IconName } from './components/ui'

function Field({ label, icon, children }: { label: string; icon: IconName; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="font-bold">{label}</span>
      <span className="flex min-h-13 items-center gap-2.5 rounded-[13px] border border-line bg-[#F3F8F8] px-3 transition
        focus-within:border-teal focus-within:bg-white">
        <Icon name={icon} size={19} />
        {children}
      </span>
    </label>
  )
}

const inputClass = 'min-w-0 flex-1 bg-transparent py-3 text-[15px] text-ink outline-none placeholder:text-muted disabled:opacity-60'

export default function Auth({ onLogin }: { onLogin: (user: User) => void }) {
  const [registering, setRegistering] = useState(false)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)
  const inFlight = useRef(false)

  function switchMode() {
    setPassword('')
    setShowPassword(false)
    setMessage('')
    setRegistering(value => !value)
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (inFlight.current) return
    const name = fullName.trim().replace(/\s+/g, ' ')
    const address = email.trim().toLowerCase()
    if (registering && name.length < 2) return setMessage('Ingresa tu nombre completo.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return setMessage('Ingresa un correo electrónico válido.')
    if (!password || (registering && (password.length < 8 || password.length > 128))) {
      return setMessage(registering ? 'Usa entre 8 y 128 caracteres.' : 'Ingresa tu contraseña.')
    }
    inFlight.current = true
    setPending(true)
    setMessage('')
    try {
      onLogin(registering ? await register(name, address, password) : await login(address, password))
    } catch (error) {
      setMessage((error as Error).message)
    } finally {
      inFlight.current = false
      setPending(false)
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-5xl items-center gap-5 px-5 pt-5 pb-8 lg:min-h-[calc(100vh-5rem)] lg:grid-cols-2 lg:gap-10">
      <div className="relative flex animate-fade-up items-center gap-3 overflow-hidden rounded-3xl bg-[#064D58] px-5 py-5.5 lg:flex-col lg:items-start lg:gap-6 lg:p-10">
        <Motif className="absolute -top-8 -right-11 w-26" />
        <div className="flex flex-1 flex-col gap-1.5 lg:gap-3">
          <h1 className="text-[27px] leading-tight font-black tracking-tight text-white lg:text-5xl">Combatamos<br />el dengue</h1>
          <p className="text-[13px] leading-normal text-[#DAF4F2] lg:text-base">
            Revisa tus síntomas, encuentra tu posta y reporta puntos que necesitan fumigación en SJL.
          </p>
        </div>
        <AppLogo width={112} className="lg:hidden" />
        <AppLogo width={260} className="max-lg:hidden lg:self-center" />
      </div>

      <form onSubmit={submit} noValidate style={{ animationDelay: '120ms' }}
        className="flex animate-fade-up flex-col gap-4.5 rounded-[22px] border border-line bg-white px-5 pt-5.5 pb-3 shadow-[0_6px_20px_rgba(9,70,80,0.1)] lg:p-8">
        <h2 className="text-[27px] font-black tracking-tight">{registering ? 'Crear cuenta' : 'Iniciar sesión'}</h2>
        {registering && (
          <Field label="Nombre completo" icon="user">
            <input className={inputClass} value={fullName} onChange={e => setFullName(e.target.value)} disabled={pending}
              autoComplete="name" maxLength={100} placeholder="Ej. María Pérez" />
          </Field>
        )}
        <Field label="Correo electrónico" icon="mail">
          <input className={inputClass} type="email" value={email} onChange={e => setEmail(e.target.value)} disabled={pending}
            autoComplete="email" autoCapitalize="none" spellCheck={false} maxLength={254} placeholder="vecino@correo.com" />
        </Field>
        <Field label="Contraseña" icon="lock">
          <input className={inputClass} type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
            disabled={pending} maxLength={128} autoComplete={registering ? 'new-password' : 'current-password'}
            placeholder={registering ? 'Mínimo 8 caracteres' : 'Tu contraseña'} />
          <button type="button" disabled={pending} onClick={() => setShowPassword(v => !v)}
            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            className="grid size-11 place-items-center rounded-lg hover:bg-teal-soft">
            <Icon name={showPassword ? 'eyeOff' : 'eye'} size={20} />
          </button>
        </Field>

        {message && <Notice>{message}</Notice>}
        <Button type="submit" icon={pending ? undefined : 'forward'} disabled={pending} className="mt-1 min-h-13.5">
          {pending ? 'Procesando…' : registering ? 'Registrarme' : 'Ingresar'}
        </Button>
        <p className="flex flex-wrap items-center justify-center gap-1.5 text-[15px] text-muted">
          {registering ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?'}
          <button type="button" disabled={pending} onClick={switchMode}
            className="min-h-11 px-1 font-extrabold text-teal hover:underline disabled:opacity-55">
            {registering ? 'Inicia sesión' : 'Regístrate'}
          </button>
        </p>
      </form>
    </div>
  )
}
