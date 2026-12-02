export function chargeStatus(status: string, expiresAt: Date) {
  return status === 'PENDING' && expiresAt.getTime() <= Date.now() ? 'EXPIRED' : status;
}
