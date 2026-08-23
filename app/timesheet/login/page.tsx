import { loginWithCode } from '@/lib/timesheet/actions';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const { error, next } = await searchParams;
  const configured = Boolean(process.env.TIMESHEET_CODE?.trim());

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-16">
      <div className="ts-card p-8">
        <p className="ts-kicker">Private</p>
        <h1 className="ts-title mb-3">Timesheet</h1>
        <p className="mb-8 text-sm ts-muted">
          Enter the access code to open your hours, projects, and invoices.
        </p>
        {configured ? (
          <form action={loginWithCode} className="space-y-5">
            <input type="hidden" name="next" value={next || '/timesheet'} />
            <label className="ts-field">
              <span>Access code</span>
              <input
                className="ts-input"
                type="password"
                name="code"
                autoFocus
                autoComplete="current-password"
                required
              />
            </label>
            {error ? <p className="text-sm" style={{ color: '#dc2626' }}>That code is wrong.</p> : null}
            <button type="submit" className="ts-btn ts-btn-primary" style={{ width: '100%' }}>
              Unlock
            </button>
          </form>
        ) : (
          <p className="text-sm ts-muted">
            Set <span className="font-mono text-sm">TIMESHEET_CODE</span> in{' '}
            <span className="font-mono text-sm">.env.local</span> and restart the app.
          </p>
        )}
      </div>
    </main>
  );
}
