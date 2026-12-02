'use client';
import { FormEvent, useEffect, useState } from 'react';

export default function Conta() {
  const [purpose, setPurpose] = useState('reset');
  const [token, setToken] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const link = new URLSearchParams(location.hash.slice(1));
    setPurpose(link.get('purpose') === 'verify' || location.search === '?verify' ? 'verify' : 'reset');
    setToken(link.get('token') || '');
    if (link.has('token')) history.replaceState(null, '', location.pathname);
  }, []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true);
    try {
      const body = { ...Object.fromEntries(new FormData(e.currentTarget)), token, purpose };
      const res = await fetch('/api/conta', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const result = await res.json(); setMessage(result.message || result.error);
    } catch { setMessage('Não foi possível concluir. Tente novamente.'); }
    finally { setBusy(false); }
  }
  return <main className="wrap dash-main"><h1>{purpose === 'verify' ? 'Confirmar e-mail' : 'Recuperar acesso'}</h1><form className="dash-panel" onSubmit={submit}>
    {purpose === 'reset' && <label>{token ? 'Nova senha' : 'E-mail da conta'}<input required type={token ? 'password' : 'email'} name={token ? 'password' : 'email'} minLength={token ? 8 : undefined} autoComplete={token ? 'new-password' : 'email'} /></label>}
    <button disabled={busy} className="btn primary">{token ? 'Confirmar' : 'Enviar link por e-mail'}</button><p role="status">{message}</p></form><a className="btn" href="/login">Voltar ao acesso</a></main>;
}
