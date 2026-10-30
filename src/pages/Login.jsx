import PageTitle from "../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../components/ui/labels";
import { adminText, useAdminText } from "../i18n/adminText";
import api from '../api/client';
import { useState, useEffect } from 'react'
import { useLocale } from '../contexts/LocaleContext';
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { toast } from 'react-toastify'

// ── Palette (matches daybook-web login) ──
const C = {
  paper:   '#F2F5F1',
  surface: '#FFFFFF',
  ink:     '#10201C',
  slate:   '#6B7C76',
  line:    '#DCE4DE',
  pine:    '#2B6E63',
  danger:  '#B3261E',
}

const ALLOWED_ROLES = ['admin', 'developer', 'teacher']

// ── Breakpoint ──
function useIsWide(breakpoint = 900) {
  const [wide, setWide] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth >= breakpoint
  )
  useEffect(() => {
    const onResize = () => setWide(window.innerWidth >= breakpoint)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [breakpoint])
  return wide
}

// ── Reveal — fade + slide up ──
function Reveal({ delay = 0, duration = 0.55, children }) {
  useAdminText();

  return (
    <div style={{ animation: `adminReveal ${duration}s cubic-bezier(0.33,1,0.68,1) ${delay}s both` }}>
      {children}
    </div>
  )
}

// ── Date line ──
function dateLine() {
  const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December']
  const now = new Date()
  const weekday = days[(now.getDay() + 6) % 7]
  return `${weekday} · ${now.getDate()} ${months[now.getMonth()]}`.toUpperCase()
}

// ── Masthead ──
function Masthead({ size = 60 }) {
  useAdminText();

  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 2.2, color: C.slate }}>
        {dateLine()}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 14 }}>
        <img src="/admin/erydu-logo-transparent.png" alt={adminText("Erydu")} style={{ width: Math.min(size, 64), height: Math.min(size, 64), objectFit: 'contain' }} />
        <div style={{ fontSize: size, lineHeight: 1, fontWeight: 800, letterSpacing: size > 50 ? -2.2 : -1.6, color: C.ink }}>{adminText("Erydu")}</div>
      </div>
      <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: 0.4, color: C.pine, marginTop: 6 }}>{adminText(" Admin panel ")}</div>
    </div>
  )
}

// ── Floating-label input ──
function FloatInput({ id, label, type = 'text', value, onChange, autoComplete, disabled, rightAdornment, onKeyDown }) {
  useAdminText();

  const [focused, setFocused] = useState(false)
  const floated = focused || (value && value.length > 0)

  return (
    <div style={{ position: 'relative' }}>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        autoComplete={autoComplete}
        disabled={disabled}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          width: '100%',
          background: C.surface,
          color: C.ink,
          fontSize: 16,
          padding: '22px 18px 10px 18px',
          paddingRight: rightAdornment ? 48 : 18,
          borderRadius: 14,
          border: `${focused ? 1.6 : 1}px solid ${focused ? C.pine : C.line}`,
          outline: 'none',
          transition: 'border-color 0.15s ease',
          fontFamily: 'inherit',
        }}
      />
      <label
        htmlFor={id}
        style={{
          position: 'absolute',
          left: 18,
          pointerEvents: 'none',
          transition: 'all 0.15s ease',
          top: floated ? 8 : '50%',
          transform: floated ? 'translateY(0)' : 'translateY(-50%)',
          fontSize: floated ? 13 : 15.5,
          fontWeight: floated ? 600 : 500,
          letterSpacing: floated ? 0.3 : 0,
          color: floated ? C.pine : C.slate,
        }}
      >
        {adminText(label)}
      </label>
      {rightAdornment && (
        <div style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', display: 'flex', alignItems: 'center' }}>
          {rightAdornment}
        </div>
      )}
    </div>
  )
}

// ── Primary button ──
function PrimaryButton({ children, loading, loadingLabel, onClick, type = 'button' }) {
  useAdminText();

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={loading}
      style={{
        width: '100%',
        height: 56,
        borderRadius: 16,
        background: C.pine,
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 600,
        letterSpacing: 0.2,
        border: 'none',
        cursor: loading ? 'not-allowed' : 'pointer',
        opacity: loading ? 0.55 : 1,
        boxShadow: loading ? 'none' : '0 8px 20px rgba(43,110,99,0.26)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        transition: 'box-shadow 0.15s, opacity 0.15s, transform 0.1s',
        fontFamily: 'inherit',
      }}
      onMouseDown={(e) => !loading && (e.currentTarget.style.transform = 'scale(0.99)')}
      onMouseUp={(e) => (e.currentTarget.style.transform = 'scale(1)')}
      onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
    >
      {actionLabel(loading ? (
        <>
          <span
            style={{
              width: 18,
              height: 18,
              borderRadius: '50%',
              border: '2px solid rgba(255,255,255,0.35)',
              borderTopColor: '#FFFFFF',
              animation: 'adminSpin 0.8s linear infinite',
            }}
          />
          <span>{loadingLabel || children}</span>
        </>
      ) : (
        children
      ))}
    </button>
  )
}

// ── Error note ──
function ErrorNote({ message }) {
  useAdminText();

  return (
    <div
      role="alert"
      style={{
        background: `${C.danger}12`,
        border: `1px solid ${C.danger}52`,
        borderRadius: 12,
        padding: '13px 14px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: 10,
      }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={C.danger} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}>
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
      <span style={{ color: C.danger, fontSize: 13.5, lineHeight: 1.35 }}>{message}</span>
    </div>
  )
}

// ── Decorative capability list ──
const CAPABILITIES = [
  { label: 'Curriculum', color: '#2B6E63' },
  { label: 'Content',    color: '#7A5AF8' },
  { label: 'Learners',   color: '#3E9AD8' },
  { label: 'Analytics',  color: '#E8A33D' },
]

function Capabilities({ rowGap = 18 }) {
  useAdminText();

  return (
    <div>
      {CAPABILITIES.map((cap, i) => (
        <div key={cap.label} style={{ display: 'flex', alignItems: 'center', marginBottom: i === CAPABILITIES.length - 1 ? 0 : rowGap }}>
          <div style={{ width: 7, height: 7, borderRadius: 999, background: cap.color, flexShrink: 0 }} />
          <div style={{ width: 11 }} />
          <div style={{ width: 78, fontSize: 10.5, fontWeight: 600, letterSpacing: 1.6, color: C.slate }}>
            {cap.label.toUpperCase()}
          </div>
          <div style={{ flex: 1, height: 1, background: C.line, position: 'relative', overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                background: cap.color,
                opacity: 0.5,
                width: 0,
                animation: `adminRevealLine 0.5s cubic-bezier(0.33,1,0.68,1) ${(0.14 + i * 0.09) * 950}ms both`,
                animationFillMode: 'forwards',
              }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

// ═══════════════════════════════════════════════════════
//  Main component
// ═══════════════════════════════════════════════════════
export default function Login() {
  useAdminText();

  const { t } = useLocale();
  const nav = useNavigate()
  const {user:signedUser,token:sessionToken,loading:authLoading, completeLogin, login } = useAuth()
  const isWide = useIsWide(900)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(()=>{if(!authLoading&&sessionToken&&ALLOWED_ROLES.includes(signedUser?.role))nav('/',{replace:true});},[authLoading,sessionToken,signedUser?.role,nav]);
  const [challenge,setChallenge]=useState(null),[challengeCode,setChallengeCode]=useState('');
  async function verifyUser2FA(e){
    e.preventDefault();setLoading(true);setError(adminText(null));
    try{const r=await api.post('/users/login/verify-2fa',{tempToken:challenge.tempToken,code:challengeCode.trim(),useBackup:challengeCode.trim().length!==6});const u=await completeLogin(r.data);if(!ALLOWED_ROLES.includes(u?.role))throw new Error();nav('/');}
    catch{setError(adminText('Invalid or expired verification code. Sign in again or try another code.'));}finally{setLoading(false);}
  }
  const submit = async (e) => {
    if (e) e.preventDefault()
    const em = email.trim()
    const pw = password

    if (!em) { setError(adminText('Enter your email')); return }
    if (!pw) { setError(adminText('Enter your password')); return }

    setError(adminText(null))
    setLoading(true)
    try {
      const user = await login(em, pw)
      if(user?.requires2FA){setChallenge(user);setLoading(false);return;}
      if (!user || !ALLOWED_ROLES.includes(user.role)) {
        setError(adminText("You don't have admin access. Contact the master admin if you believe this is a mistake."))
        setLoading(false)
        return
      }
      toast.success(adminText('Welcome back!'))
      nav('/')
    } catch (err) {
      setError(adminText("That email and password don't match. Check them and try again."))
      setLoading(false)
    }
  }

  const Form = challenge ? (
    <form onSubmit={verifyUser2FA} style={{display:'grid',gap:16}}>
      <PageTitle as="h2">{headingLabel(adminText("Two-factor verification"))}</PageTitle><p>{adminText("Enter your authenticator code or an unused recovery code.")}</p>
      <input aria-label={adminText("Two-factor code")} autoComplete="one-time-code" value={challengeCode} onChange={e=>setChallengeCode(e.target.value)} style={{padding:16,border:'1px solid #ccd8cf',borderRadius:12}} />
      {error&&<p role="alert">{error}</p>}
      <button type="submit" disabled={loading}>{actionLabel(adminText("Verify"))}</button><button type="button" onClick={()=>setChallenge(null)}>{actionLabel(adminText("Back to sign in"))}</button>
    </form>
  ) : (
    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <FloatInput
        id="admin-login-email"
        label={adminText(t('admin.auto.email'))}
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        autoComplete="email"
        disabled={loading}
      />

      <FloatInput
        id="admin-login-password"
        label={adminText(t('admin.auto.password'))}
        type={showPw ? 'text' : 'password'}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete="current-password"
        disabled={loading}
        rightAdornment={
          <button
            type="button"
            onClick={() => setShowPw((v) => !v)}
            tabIndex={-1}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 6, color: C.slate, display: 'flex', alignItems: 'center' }}
            aria-label={adminText(showPw ? 'Hide password' : 'Show password')}
          >
            {actionLabel(showPw ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22"/>
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
            ))}
          </button>
        }
      />

      {error && (
        <div style={{ paddingTop: 0 }}>
          <ErrorNote message={adminText(error)} />
        </div>
      )}

      <div style={{ marginTop: 8 }}>
        <PrimaryButton type="submit" loading={loading} loadingLabel="Signing in…">{t('admin.auto.sign_in')}</PrimaryButton>
      </div>

      <p style={{ fontSize: 13, color: C.slate, textAlign: 'center', margin: '4px 0 0' }}>{t('admin.auto.use_your_staff_credentials_forgot_your_password_contact_the_')}</p>
    </form>
  )

  // ── Wide layout ──
  if (isWide) {
    return (
      <>
        <style>{`
          @keyframes adminReveal { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
          @keyframes adminRevealLine { from { width: 0; } to { width: 100%; } }
          @keyframes adminSpin { to { transform: rotate(360deg); } }
        `}</style>
        <div style={{ minHeight: '100vh', background: C.paper, display: 'flex' }}>
          {/* Left — surface */}
          <div style={{ flex: 6, background: C.surface, padding: '56px 72px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
            <div style={{ maxWidth: 480, width: '100%' }}>
              <Reveal delay={0.0}>
                <Masthead size={60} />
              </Reveal>
              <div style={{ height: 44 }} />
              <Reveal delay={0.08}>
                <Capabilities rowGap={19} />
              </Reveal>
            </div>
          </div>

          <div style={{ width: 1, background: C.line }} />

          {/* Right — paper */}
          <div style={{ flex: 5, background: C.paper, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 56px' }}>
            <div style={{ maxWidth: 372, width: '100%' }}>
              <Reveal delay={0.3}>
                <p style={{ fontSize: 17, lineHeight: 1.4, fontWeight: 600, color: C.ink, margin: 0, marginBottom: 24 }}>{t('admin.auto.sign_in_to_the_admin_panel')}</p>
                {Form}
              </Reveal>
            </div>
          </div>
        </div>
      </>
    )
  }

  // ── Compact layout ──
  return (
    <>
      <style>{`
        @keyframes adminReveal { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes adminRevealLine { from { width: 0; } to { width: 100%; } }
        @keyframes adminSpin { to { transform: rotate(360deg); } }
      `}</style>
      <div style={{ minHeight: '100vh', background: C.paper, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px 24px 28px' }}>
        <div style={{ maxWidth: 420, width: '100%' }}>
          <Reveal delay={0.0}>
            <Masthead size={46} />
          </Reveal>
          <div style={{ height: 28 }} />
          <Reveal delay={0.08}>
            <Capabilities rowGap={15} />
          </Reveal>
          <div style={{ height: 30 }} />
          <Reveal delay={0.34}>
            <p style={{ fontSize: 15, lineHeight: 1.4, color: C.slate, margin: 0 }}>{t('admin.auto.sign_in_to_the_admin_panel')}</p>
          </Reveal>
          <div style={{ height: 26 }} />
          <Reveal delay={0.4}>{Form}</Reveal>
        </div>
      </div>
    </>
  )
}
