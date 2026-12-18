import { ArrowRightIcon } from 'lucide-react';
import { useState } from 'react';
import { AUTH_BUTTON, AUTH_FIELD, AuthShell } from '@/components/auth-shell';
import { Field, Mono } from '@/components/common';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function Login({ message }: { message?: string | undefined }) {
  const [code, setCode] = useState('');
  const enter = () => {
    location.hash = `codigo=${encodeURIComponent(code.trim())}`;
    location.reload();
  };
  return (
    <AuthShell
      title="Hola de nuevo"
      description={
        <>
          Vuelve a abrir Forja (el acceso directo o <Mono>forja</Mono> en tu terminal): abre el panel con una sesión nueva. También puedes pegar aquí el código del enlace.
        </>
      }
    >
      <form
        className="grid gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          enter();
        }}
      >
        {message ? (
          <Alert variant="destructive">
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        ) : null}
        <Field label="Código de acceso" htmlFor="codigo">
          <Input id="codigo" type="password" autoComplete="off" className={AUTH_FIELD} value={code} onChange={(e) => setCode(e.target.value)} />
        </Field>
        <Button type="submit" disabled={!code.trim()} className={AUTH_BUTTON}>
          Ingresar <ArrowRightIcon />
        </Button>
      </form>
    </AuthShell>
  );
}
