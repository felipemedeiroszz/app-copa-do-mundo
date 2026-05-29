'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { Loader2, Eye, EyeOff, CheckCircle2, XCircle, Upload, Mail, Lock, User } from 'lucide-react'
import Link from 'next/link'
import { cities } from 'estados-cidades'

const STATES = [
  { value: 'AC', label: 'Acre' },
  { value: 'AL', label: 'Alagoas' },
  { value: 'AP', label: 'Amapá' },
  { value: 'AM', label: 'Amazonas' },
  { value: 'BA', label: 'Bahia' },
  { value: 'CE', label: 'Ceará' },
  { value: 'DF', label: 'Distrito Federal' },
  { value: 'ES', label: 'Espírito Santo' },
  { value: 'GO', label: 'Goiás' },
  { value: 'MA', label: 'Maranhão' },
  { value: 'MT', label: 'Mato Grosso' },
  { value: 'MS', label: 'Mato Grosso do Sul' },
  { value: 'MG', label: 'Minas Gerais' },
  { value: 'PA', label: 'Pará' },
  { value: 'PB', label: 'Paraíba' },
  { value: 'PR', label: 'Paraná' },
  { value: 'PE', label: 'Pernambuco' },
  { value: 'PI', label: 'Piauí' },
  { value: 'RJ', label: 'Rio de Janeiro' },
  { value: 'RN', label: 'Rio Grande do Norte' },
  { value: 'RS', label: 'Rio Grande do Sul' },
  { value: 'RO', label: 'Rondônia' },
  { value: 'RR', label: 'Roraima' },
  { value: 'SC', label: 'Santa Catarina' },
  { value: 'SP', label: 'São Paulo' },
  { value: 'SE', label: 'Sergipe' },
  { value: 'TO', label: 'Tocantins' },
]

const CITIES_BY_STATE: Record<string, string[]> = {}
STATES.forEach(estado => {
  CITIES_BY_STATE[estado.value] = cities(estado.value)
})

function AuthShell({
  children,
  title,
  subtitle,
  footer,
  wide = false,
}: {
  children: React.ReactNode
  title: string
  subtitle: string
  footer: React.ReactNode
  wide?: boolean
}) {
  return (
    <div className="w-full mx-auto px-4 py-8 sm:py-12">
      <div
        className={`mx-auto glass-card rounded-2xl border border-white/10 overflow-hidden ${
          wide ? 'max-w-2xl' : 'max-w-[440px]'
        }`}
      >
        <div className="border-b border-white/5 bg-gradient-to-r from-primary/10 via-transparent to-accent/5 px-6 py-8 text-center">
          <img
            src="/logoo.png"
            alt="World Stickers"
            className="mx-auto h-16 w-auto object-contain sm:h-[72px]"
          />
          <h1 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl text-white">
            {title}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
        </div>

        <div className="px-6 py-6 sm:px-8 sm:py-8">{children}</div>

        <div className="border-t border-white/5 bg-muted/20 px-6 py-4 text-center text-sm">
          {footer}
        </div>
      </div>
    </div>
  )
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string
  htmlFor: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor} className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </Label>
      {children}
    </div>
  )
}

export function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      toast.error('Erro ao entrar', {
        description:
          error.message === 'Invalid login credentials'
            ? 'Email ou senha incorretos'
            : error.message,
      })
      setIsLoading(false)
      return
    }

    toast.success('Bem-vindo de volta!')
    router.push('/')
    router.refresh()
  }

  return (
    <AuthShell
      title="Entrar"
      subtitle="Acesse sua coleção de figurinhas"
      footer={
        <>
          Não tem conta?{' '}
          <Link href="/auth/sign-up" className="font-semibold text-primary hover:text-accent">
            Criar conta
          </Link>
        </>
      }
    >
      <form onSubmit={handleLogin} className="space-y-4">
        <Field label="Email" htmlFor="email">
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="glow-input h-11 pl-10"
            />
          </div>
        </Field>

        <Field label="Senha" htmlFor="password">
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="glow-input h-11 pl-10 pr-11"
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </Field>

        <Button type="submit" className="w-full h-11 btn-neon mt-2" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Entrar
        </Button>
      </form>
    </AuthShell>
  )
}

export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [username, setUsername] = useState('')
  const [fullName, setFullName] = useState('')
  const [state, setState] = useState('')
  const [city, setCity] = useState('')
  const [profilePhotoFile, setProfilePhotoFile] = useState<File | null>(null)
  const [profilePhotoPreview, setProfilePhotoPreview] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle')
  const router = useRouter()
  const supabase = createClient()

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newUsername = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '')
    setUsername(newUsername)
    if (newUsername.length > 2) {
      setUsernameStatus('checking')
      setTimeout(() => {
        setUsernameStatus(newUsername === 'admin' ? 'taken' : 'available')
      }, 400)
    } else {
      setUsernameStatus('idle')
    }
  }

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (usernameStatus === 'taken') {
      toast.error('Nome de usuário já está em uso')
      return
    }
    if (password !== confirmPassword) {
      toast.error('As senhas não coincidem')
      return
    }
    if (!profilePhotoFile) {
      toast.error('Adicione uma foto de perfil')
      return
    }

    setIsLoading(true)
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo:
          process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ??
          `${window.location.origin}/auth/callback`,
        data: { username, full_name: fullName, state, city },
      },
    })

    if (error) {
      toast.error('Erro ao criar conta', { description: error.message })
      setIsLoading(false)
      return
    }
    router.push('/auth/sign-up-success')
  }

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setProfilePhotoFile(file)
    const reader = new FileReader()
    reader.onloadend = () => setProfilePhotoPreview(reader.result as string)
    reader.readAsDataURL(file)
  }

  const availableCities = state ? CITIES_BY_STATE[state] : []

  return (
    <AuthShell
      wide
      title="Criar conta"
      subtitle="Junte-se à comunidade de colecionadores"
      footer={
        <>
          Já tem conta?{' '}
          <Link href="/auth/login" className="font-semibold text-primary hover:text-accent">
            Entrar
          </Link>
        </>
      }
    >
      <form onSubmit={handleSignUp} className="space-y-5 max-h-[min(58vh,520px)] overflow-y-auto pr-1 -mr-1">
        <div className="flex flex-col items-center gap-2 sm:flex-row sm:items-center sm:gap-4 pb-1">
          <label className="relative flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-primary/40 bg-primary/5 hover:border-primary transition-colors">
            {profilePhotoPreview ? (
              <img src={profilePhotoPreview} alt="" className="h-full w-full object-cover" />
            ) : (
              <Upload className="h-8 w-8 text-primary/50" />
            )}
            <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
          </label>
          <p className="text-xs text-muted-foreground text-center sm:text-left">
            Foto de perfil <span className="text-primary">*</span>
            <br />
            Toque para enviar
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nome completo" htmlFor="fullName">
            <Input
              id="fullName"
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              placeholder="Seu nome"
              className="glow-input h-11"
              autoComplete="name"
            />
          </Field>

          <Field label="Usuário" htmlFor="username">
            <div className="relative">
              <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="username"
                value={username}
                onChange={handleUsernameChange}
                placeholder="seu_usuario"
                required
                className="glow-input h-11 pl-10 pr-10"
              />
              {usernameStatus !== 'idle' && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2">
                  {usernameStatus === 'checking' ? (
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  ) : usernameStatus === 'available' ? (
                        <CheckCircle2 className="h-4 w-4 text-primary" />
                      ) : (
                        <XCircle className="h-4 w-4 text-accent" />
                  )}
                </span>
              )}
            </div>
          </Field>
        </div>

        <Field label="Email" htmlFor="signup-email">
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="signup-email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="seu@email.com"
              required
              className="glow-input h-11 pl-10"
            />
          </div>
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Senha" htmlFor="signup-password">
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Mín. 6 caracteres"
                required
                minLength={6}
                className="glow-input h-11 pl-10 pr-10"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </Field>

          <Field label="Confirmar senha" htmlFor="confirmPassword">
            <Input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              placeholder="Repita a senha"
              required
              className="glow-input h-11"
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Estado" htmlFor="state">
            <select
              id="state"
              value={state}
              onChange={e => {
                setState(e.target.value)
                setCity('')
              }}
              required
              className="glow-input h-11 w-full rounded-xl px-3 text-sm"
            >
              <option value="">UF</option>
              {STATES.map(s => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Cidade" htmlFor="city">
            <input
              id="city"
              list="city-list"
              value={city}
              onChange={e => setCity(e.target.value)}
              disabled={!state}
              required
              placeholder={state ? 'Sua cidade' : 'Selecione o estado'}
              className="glow-input h-11 w-full rounded-xl px-3 text-sm disabled:opacity-50"
            />
            <datalist id="city-list">
              {availableCities.map(c => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </Field>
        </div>

        <Button
          type="submit"
          className="w-full h-11 btn-neon sticky bottom-0"
          disabled={isLoading || usernameStatus === 'taken' || !profilePhotoFile}
        >
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Criar conta
        </Button>
      </form>
    </AuthShell>
  )
}
