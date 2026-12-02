'use client';
import { useEffect, useState } from 'react';

type Charge = { id: string; donorName: string; amountCents: number; status: string; mode: string };
const labels: Record<string,string> = { PENDING: 'Pendente', EXPIRED: 'Expirado', PAID: 'Pago', REFUNDED: 'Reembolsado', LOST: 'Contestado' };
export default function Carteira() {
  const [rows, setRows] = useState<Charge[]>([]);
  const [note,setNote] = useState('Carregando...');
  useEffect(() => { fetch('/api/wallet').then(async r => {
    if (r.status === 401) { location.assign('/login?auth=login_required'); return; }
    if (!r.ok) throw new Error();
    const data = await r.json(); setRows(data.charges); setNote(data.charges.length ? '' : 'Nenhuma cobrança registrada.');
  }).catch(() => setNote('Histórico indisponível.')); }, []);
  return <main className="wrap dash-main"><a href="/dashboard">Voltar ao painel</a><h1>Histórico de apoios</h1><p>Últimas 50 cobranças. Valores brutos, antes de taxas. Não representam saldo para saque.</p><p role="status">{note}</p><ul>{rows.map(c => <li key={c.id}>{c.donorName}: {(c.amountCents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})} ({labels[c.status] || c.status}{c.mode !== 'live' && ', teste'})</li>)}</ul></main>;
}
