import { CheckIcon } from 'lucide-react';
import type { ReactNode } from 'react';

const TASKS = ['Leer el requerimiento', 'Separar en tareas', 'Programar y probar', 'Revisar los cambios'];

/**
 * The door to Forja, same frame as the Winkstec ERP login: the form on the left and, on
 * wide screens, a sample task list on the right. The drawing reads no data.
 */
export function AuthShell({ title, description, children }: { title: string; description: ReactNode; children: ReactNode }) {
  return (
    <main className="grid min-h-dvh bg-background lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <section className="flex min-w-0 flex-col px-5 py-6 sm:px-10 lg:px-14">
        <p className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight">
          <span className="h-5 w-1.5 rounded-full bg-[#D42325]" aria-hidden />
          <span>
            Winkstec <span className="font-semibold text-muted-foreground">Forja</span>
          </span>
        </p>
        <div className="mx-auto flex w-full max-w-[25rem] flex-1 flex-col justify-start gap-7 pt-10 pb-8 sm:justify-center sm:pt-6">
          <header className="space-y-2">
            <h1 className="font-display text-[2.1rem] leading-[1.05] font-semibold tracking-[-0.02em] text-balance">{title}</h1>
            <p className="text-pretty text-muted-foreground">{description}</p>
          </header>
          {children}
        </div>
      </section>
      <aside aria-hidden className="relative hidden overflow-hidden bg-[#D42325] text-white lg:block">
        <div className="flex h-full flex-col px-14 pt-14 xl:px-20">
          <p className="max-w-[13ch] font-display text-[clamp(2.6rem,4.3vw,4.4rem)] leading-[0.95] font-bold tracking-[-0.035em] text-balance">Tus agentes trabajando en orden.</p>
          <div className="relative mt-12 flex-1">
            <div className="absolute inset-x-0 top-0 z-10 mx-auto h-3 w-[25rem] max-w-full rounded-full bg-[#7A0A10] shadow-[0_10px_18px_-6px_rgb(0_0_0/.45)]" />
            <div className="absolute inset-x-0 top-1.5 bottom-0 overflow-hidden">
              <div className="auth-receipt mx-auto w-[22.5rem] max-w-[92%] bg-[#FCFCFA] px-7 pt-9 pb-12 text-[#110F0D]">
                <div className="flex items-baseline justify-between border-b border-dashed border-[#110F0D]/30 pb-4">
                  <span className="font-display text-xl font-bold">Plan de ejemplo</span>
                  <span className="text-sm opacity-60">4 tareas</span>
                </div>
                <ul className="space-y-4 py-6 text-sm font-medium">
                  {TASKS.map((task, i) => (
                    <li key={task} className="flex items-center gap-2.5">
                      <span className="auth-step grid size-5 place-items-center rounded-full bg-[#D42325] text-white" style={{ animationDelay: `${1.15 + i * 0.4}s` }}>
                        <CheckIcon className="size-3" strokeWidth={3} />
                      </span>
                      <span className="auth-task" style={{ animationDelay: `${1.25 + i * 0.4}s` }}>
                        {task}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="auth-step border-t border-dashed border-[#110F0D]/30 pt-5 font-display text-3xl font-bold" style={{ animationDelay: '2.9s' }}>
                  Listo
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </main>
  );
}

/** Sizes of the standard: 48 px controls and 16 px text, so iPhones do not zoom in. */
export const AUTH_FIELD = 'h-12 rounded-xl px-4 text-base md:text-base';
export const AUTH_BUTTON = 'h-12 w-full rounded-xl bg-[#D42325] text-base font-semibold text-white hover:bg-[#B00C15]';
