import '../index.css';
import { setNonce } from 'get-nonce';
import { ArrowRightIcon, EyeIcon, EyeOffIcon, LoaderCircleIcon } from 'lucide-react';
import { type ComponentProps, type FormEvent, type ReactNode, StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AUTH_BUTTON, AUTH_FIELD, AuthShell } from '@/components/auth-shell';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTheme } from '@/hooks/use-theme';

/**
 * Login of server mode (v3/PLAN.md §6.9). It is its own bundle: without a session the
 * server only hands out this page and its files, never the panel.
 */
const nonce = document.querySelector<HTMLMetaElement>('meta[name="forja-nonce"]')?.content;
if (nonce && nonce !== '__FORJA_NONCE__') setNonce(nonce);

type Step = 'entrar' | 'registro' | 'verificar' | 'recuperar' | 'nueva-clave';

async function post(path: string, body: object): Promise<{ mensaje?: string }> {
  const res = await fetch(path, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = (await res.json().catch(() => ({}))) as { mensaje?: string; error?: { mensaje?: string } };
  if (!res.ok) throw new Error(data.error?.mensaje ?? `error ${res.status}`);
  return data;
}

function Field({ id, label, children, extra }: { id: string; label: string; children: ReactNode; extra?: ReactNode }) {
  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between">
        <Label htmlFor={id}>{label}</Label>
        {extra}
      </div>
      {children}
    </div>
  );
}

function PasswordInput({ id = 'clave', ...props }: ComponentProps<typeof Input>) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input id={id} type={visible ? 'text' : 'password'} maxLength={128} required className={`${AUTH_FIELD} pr-12`} {...props} />
      <button
        type="button"
        aria-pressed={visible}
        aria-label="Mostrar contraseña"
        onClick={() => setVisible((v) => !v)}
        className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-r-xl text-muted-foreground hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        {visible ? <EyeOffIcon className="size-5" /> : <EyeIcon className="size-5" />}
      </button>
    </div>
  );
}

function Submit({ busy, working, disabled, children }: { busy: boolean; working: string; disabled?: boolean; children: ReactNode }) {
  return (
    <Button type="submit" disabled={busy || disabled} className={AUTH_BUTTON}>
      {busy ? (
        <>
          <LoaderCircleIcon className="animate-spin" /> {working}
        </>
      ) : (
        <>
          {children} <ArrowRightIcon />
        </>
      )}
    </Button>
  );
}

function LoginPage() {
  useTheme();
  const [step, setStep] = useState<Step>('entrar');
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    fetch('/v1/auth/estado', { credentials: 'same-origin' })
      .then((r) => r.json() as Promise<{ registro_abierto?: boolean; sesion?: boolean }>)
      .then((s) => {
        if (s.sesion) location.replace('/');
        setOpen(Boolean(s.registro_abierto));
      })
      .catch(() => {});
  }, []);

  const go = (next: Step, message: string | null = null) => {
    setStep(next);
    setError(null);
    setInfo(message);
    setCode('');
  };

  const run = async (e: FormEvent, fn: () => Promise<void>) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const samePasswords = () => {
    if (password !== password2) throw new Error('las contraseñas no coinciden');
  };

  const title: Record<Step, [string, string]> = {
    entrar: ['Hola de nuevo', 'Entra para seguir donde lo dejaste.'],
    registro: ['Crear la cuenta del dueño', 'El registro está cerrado para cualquier otro correo.'],
    verificar: ['Verificación de correo', 'Escribe el código de 6 dígitos que te enviamos.'],
    recuperar: ['Recupera tu cuenta', 'Si existe una cuenta, enviaremos un código seguro al correo.'],
    'nueva-clave': ['Define una nueva contraseña', 'Escribe el código que recibiste y tu nueva contraseña.'],
  };

  const emailField = (
    <Field id="email" label="Correo">
      <Input id="email" type="email" autoComplete="username" spellCheck={false} required className={AUTH_FIELD} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@empresa.com" />
    </Field>
  );
  const codeField = (
    <Field id="codigo" label="Código">
      <Input
        id="codigo"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        required
        className={`${AUTH_FIELD} text-center font-mono tracking-[0.5em]`}
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
      />
    </Field>
  );
  const newPasswordFields = (
    <>
      <Field id="clave" label="Contraseña">
        <PasswordInput autoComplete="new-password" minLength={10} value={password} onChange={(e) => setPassword(e.target.value)} />
      </Field>
      <Field id="clave2" label="Repite la contraseña">
        <PasswordInput id="clave2" autoComplete="new-password" minLength={10} value={password2} onChange={(e) => setPassword2(e.target.value)} />
      </Field>
      <p className="text-xs text-muted-foreground">Al menos 10 caracteres.</p>
    </>
  );

  let form: ReactNode;
  if (step === 'entrar')
    form = (
      <form
        className="grid gap-5"
        onSubmit={(e) =>
          void run(e, async () => {
            await post('/v1/auth/entrar', { email, clave: password });
            location.replace('/');
          })
        }
      >
        {emailField}
        <Field
          id="clave"
          label="Contraseña"
          extra={
            <button type="button" className="text-sm font-medium underline-offset-4 hover:underline" onClick={() => go('recuperar')}>
              ¿La olvidaste?
            </button>
          }
        >
          <PasswordInput autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <Submit busy={busy} working="Entrando…">
          Ingresar
        </Submit>
      </form>
    );
  else if (step === 'registro')
    form = (
      <form
        className="grid gap-5"
        onSubmit={(e) =>
          void run(e, async () => {
            samePasswords();
            const r = await post('/v1/auth/registro', { email, clave: password });
            go('verificar', r.mensaje ?? null);
          })
        }
      >
        {emailField}
        {newPasswordFields}
        <Submit busy={busy} working="Creando…">
          Crear cuenta
        </Submit>
      </form>
    );
  else if (step === 'verificar')
    form = (
      <form
        className="grid gap-5"
        onSubmit={(e) =>
          void run(e, async () => {
            const r = await post('/v1/auth/verificar', { email, codigo: code });
            setOpen(false);
            go('entrar', r.mensaje ?? null);
          })
        }
      >
        {emailField}
        {codeField}
        <Submit busy={busy} working="Verificando…" disabled={code.length !== 6}>
          Verificar
        </Submit>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={busy}
          onClick={(e) =>
            void run(e, async () => {
              const r = await post('/v1/auth/reenviar', { email });
              setInfo(r.mensaje ?? null);
            })
          }
        >
          Enviar otro código
        </Button>
      </form>
    );
  else if (step === 'recuperar')
    form = (
      <form
        className="grid gap-5"
        onSubmit={(e) =>
          void run(e, async () => {
            const r = await post('/v1/auth/recuperar', { email });
            go('nueva-clave', r.mensaje ?? null);
          })
        }
      >
        {emailField}
        <Submit busy={busy} working="Enviando…">
          Enviar código
        </Submit>
      </form>
    );
  else
    form = (
      <form
        className="grid gap-5"
        onSubmit={(e) =>
          void run(e, async () => {
            samePasswords();
            const r = await post('/v1/auth/recuperar/confirmar', { email, codigo: code, clave: password });
            go('entrar', r.mensaje ?? null);
          })
        }
      >
        {emailField}
        {codeField}
        {newPasswordFields}
        <Submit busy={busy} working="Guardando…" disabled={code.length !== 6}>
          Guardar contraseña
        </Submit>
      </form>
    );

  return (
    <AuthShell title={title[step][0]} description={title[step][1]}>
      <div className="space-y-6">
        {info ? (
          <Alert>
            <AlertDescription>{info}</AlertDescription>
          </Alert>
        ) : null}
        {error ? (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}
        {form}
        <div className="text-sm text-muted-foreground">
          {step !== 'entrar' ? (
            <button type="button" className="font-medium text-foreground underline underline-offset-4" onClick={() => go('entrar')}>
              Volver a ingresar
            </button>
          ) : open ? (
            <p>
              ¿Aún no tienes cuenta?{' '}
              <button type="button" className="font-medium text-foreground underline underline-offset-4" onClick={() => go('registro')}>
                Crear la cuenta del dueño
              </button>
            </p>
          ) : (
            <p>Sólo entra el dueño de esta instalación.</p>
          )}
        </div>
      </div>
    </AuthShell>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LoginPage />
  </StrictMode>,
);
