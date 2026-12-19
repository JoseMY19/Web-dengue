import { useEffect, useState } from 'react'
import { currentUser, endSession, hasSession, setUnauthorizedHandler, type User } from './api'
import Auth from './Auth'
import { AppLogo, Brand, Button, ColorStripe, Icon, type IconName } from './components/ui'
import Dashboard from './admin/Dashboard'
import Incidencias from './admin/Incidencias'
import Postas from './postas/Postas'
import Reportes from './reportes/Reportes'
import Sintomas, { type FiltroPostas } from './sintomas/Sintomas'
import Zonas from './zonas/Zonas'

type Seccion = 'sintomas' | 'zonas' | 'postas' | 'reportes' | 'dashboard' | 'incidencias'

const secciones: { id: Seccion; label: string; icon: IconName }[] = [
  { id: 'sintomas', label: 'Síntomas', icon: 'pulse' },
  { id: 'zonas', label: 'Casos', icon: 'map' },
  { id: 'postas', label: 'Postas', icon: 'hospital' },
  { id: 'reportes', label: 'Reportes', icon: 'pin' },
]

// Panel municipal: solo para cuentas con rol admin (el backend también lo exige).
const seccionesAdmin: { id: Seccion; label: string; icon: IconName }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'chart' },
  { id: 'incidencias', label: 'Incidencias', icon: 'inbox' },
]

const todas = [...secciones, ...seccionesAdmin]

function seccionesDe(user: User) {
  return user.role === 'admin' ? todas : secciones
}

const SPLASH_MS = 1200

// La pestaña activa vive en la URL (#postas), así se conserva al recargar.
function seccionDeUrl(): Seccion {
  const hash = window.location.hash.slice(1)
  return todas.some(s => s.id === hash) ? hash as Seccion : 'sintomas'
}

function Splash() {
  return (
    <div role="status" aria-label="Cargando Alerta Dengue SJL" className="flex min-h-full flex-col items-center justify-center gap-6 bg-white px-7 py-10">
      <div className="relative grid h-60 w-70 place-items-center">
        <span className="absolute size-45 animate-ripple rounded-full border-3 border-[#F08A93] bg-[rgba(227,6,19,0.05)]" />
        <span className="absolute size-45 animate-ripple rounded-full border-3 border-[#F08A93] bg-[rgba(227,6,19,0.05)] [animation-delay:0.8s]" />
        <h1 className="relative animate-pop"><AppLogo width={250} /></h1>
      </div>
      <p className="animate-fade-up text-center text-[15px] text-muted [animation-delay:300ms]">Síntomas, postas cercanas y reportes vecinales</p>
      <div className="animate-fade-up [animation-delay:450ms]"><Brand size="wide" showName={false} /></div>
      <div className="flex w-60 animate-fade-up flex-col items-center gap-2.5 [animation-delay:500ms]">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5EEEE]">
          <div className="h-full animate-grow bg-[linear-gradient(90deg,#C81026_0_20%,#CF0072_20%_40%,#F4A500_40%_60%,#87B622_60%_80%,#269BB1_80%)]" />
        </div>
        <p className="text-xs font-extrabold tracking-[0.1em] text-[#7B9295] uppercase">Combatamos el dengue</p>
      </div>
    </div>
  )
}

function Home({ user, seccion, onSeccion }: { user: User; seccion: Seccion; onSeccion: (s: Seccion) => void }) {
  // Cada vez que se pide ver postas desde Síntomas cambia la clave: Postas abre con el filtro y ubica al usuario.
  const [postas, setPostas] = useState<{ key: number; filtro: FiltroPostas; ubicar: boolean }>({ key: 0, filtro: 'todos', ubicar: false })

  function verPostas(filtro: FiltroPostas) {
    setPostas(actual => ({ key: actual.key + 1, filtro, ubicar: true }))
    onSeccion('postas')
  }

  // Desde el dashboard se abre Incidencias con una seleccionada (o en la lista de pendientes).
  const [incidencia, setIncidencia] = useState<{ key: number; id?: string }>({ key: 0 })
  function abrirIncidencia(id?: string) {
    setIncidencia(actual => ({ key: actual.key + 1, id }))
    onSeccion('incidencias')
  }

  const visible = seccionesDe(user).some(s => s.id === seccion) ? seccion : 'sintomas'

  return (
    <main key={visible} className="animate-fade-up">
      {visible === 'sintomas' && <Sintomas onVerPostas={verPostas} onVerZonas={() => onSeccion('zonas')} />}
      {visible === 'zonas' && <Zonas onVerPostas={() => verPostas('todos')} />}
      {visible === 'postas' && <Postas key={postas.key} filtroInicial={postas.filtro} ubicarAlAbrir={postas.ubicar} />}
      {visible === 'reportes' && <Reportes />}
      {visible === 'dashboard' && <Dashboard onAbrir={abrirIncidencia} />}
      {visible === 'incidencias' && <Incidencias key={incidencia.key} inicial={incidencia.id} />}
    </main>
  )
}

function Tabs({ items, value, onChange, className }: { items: typeof secciones; value: Seccion; onChange: (s: Seccion) => void; className: string }) {
  return (
    <nav aria-label="Secciones" className={className}>
      {items.map(tab => {
        const active = tab.id === value
        return (
          <a key={tab.id} href={'#' + tab.id} aria-current={active ? 'page' : undefined}
            onClick={event => { event.preventDefault(); onChange(tab.id) }}
            className={`flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-4 transition max-lg:px-1
              max-lg:min-h-14 max-lg:flex-col max-lg:gap-0.5 lg:min-h-10
              ${active ? 'bg-[#E1F1EF] font-black text-teal' : 'font-bold text-muted hover:text-ink'}`}>
            <Icon name={tab.icon} size={22} className={`transition ${active ? 'scale-110' : ''}`} />
            <span className="max-lg:text-[11.5px] lg:text-sm">{tab.label}</span>
          </a>
        )
      })}
    </nav>
  )
}

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [starting, setStarting] = useState(true)
  const [seccion, setSeccion] = useState<Seccion>(seccionDeUrl)

  // Si el servidor responde que la sesión venció, se vuelve a la pantalla de inicio de sesión.
  useEffect(() => { setUnauthorizedHandler(() => setUser(null)) }, [])

  // Splash mínimo y, si quedó una sesión en esta pestaña, se recupera el usuario.
  useEffect(() => {
    const minimum = new Promise(resolve => setTimeout(resolve, SPLASH_MS))
    const restore = hasSession() ? currentUser().catch(() => { endSession(); return null }) : Promise.resolve(null)
    Promise.all([restore, minimum]).then(([restored]) => {
      setUser(restored)
      setStarting(false)
    })
  }, [])

  useEffect(() => {
    const onHash = () => setSeccion(seccionDeUrl())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  function cambiarSeccion(next: Seccion) {
    if (window.location.hash !== '#' + next) history.pushState(null, '', '#' + next)
    setSeccion(next)
    window.scrollTo({ top: 0 })
  }

  function signOut() {
    endSession()
    setUser(null)
  }

  if (starting) return <Splash />

  return (
    <div className={`min-h-full ${user ? '' : 'bg-white'}`}>
      <div className="sticky top-0 z-20">
        <ColorStripe />
        <header className="border-b border-[#C9DADB] bg-white/95 shadow-[0_2px_10px_rgba(16,42,46,0.05)] backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4.5 py-3">
            <Brand />
            {user && <Tabs items={seccionesDe(user)} value={seccion} onChange={cambiarSeccion}
              className={`hidden flex-1 gap-1 lg:flex ${user.role === 'admin' ? 'max-w-3xl' : 'max-w-md'}`} />}
            {user && (
              <div className="flex items-center gap-3">
                <span className="hidden text-sm font-bold text-muted xl:block">{user.fullName}</span>
                <Button secondary icon="logout" onClick={signOut} aria-label="Salir" className="min-h-10 px-3 py-2">
                  <span className="max-sm:hidden">Salir</span>
                </Button>
              </div>
            )}
          </div>
        </header>
      </div>

      {user ? <>
        <Home key={user.id} user={user} seccion={seccion} onSeccion={cambiarSeccion} />
        <div className="pointer-events-none fixed inset-x-0 bottom-3 z-20 flex justify-center px-5 lg:hidden">
          <Tabs items={seccionesDe(user)} value={seccion} onChange={cambiarSeccion}
            className="pointer-events-auto flex w-full max-w-120 gap-1 rounded-[36px] border border-[#C9E0E1]/90 bg-white/95 p-1.5
              shadow-[0_10px_30px_rgba(9,70,80,0.18),0_2px_6px_rgba(9,70,80,0.08)] backdrop-blur" />
        </div>
      </> : <Auth onLogin={setUser} />}
    </div>
  )
}
