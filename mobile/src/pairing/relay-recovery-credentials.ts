import type {
  DeviceCredentialInstalled,
  PairingGetEndpointsResult
} from '../../../src/shared/remote-runtime/relay/mobile-relay-credential-contract'
import type { PairingRelay } from '../../../src/shared/remote-runtime/pairing/mobile-relay-pairing-offer'
import type { MobileRelayCredentialBundle } from '../host-credentials/mobile-relay-credential-bundle'
import type { MobileRelayPairingJournal } from './mobile-relay-pairing-journal'

export function recoveryCredentials(
  journal: MobileRelayPairingJournal,
  bundle: MobileRelayCredentialBundle | null,
  now: number
): { kind: 'resume' | 'invite'; token: string }[] {
  const credentials: { kind: 'resume' | 'invite'; token: string }[] = [
    { kind: 'resume', token: journal.secrets.pendingResumeToken }
  ]
  if (bundle?.current.token && bundle.current.token !== journal.secrets.pendingResumeToken) {
    credentials.push({ kind: 'resume', token: bundle.current.token })
  }
  if (journal.metadata.relay.inviteExpiresAt > now) {
    credentials.push({ kind: 'invite', token: journal.secrets.inviteToken })
  }
  return credentials
}

export function pairingRelay(journal: MobileRelayPairingJournal): PairingRelay {
  return { ...journal.metadata.relay, inviteToken: journal.secrets.inviteToken }
}

export function assertCommitted(
  endpoints: PairingGetEndpointsResult,
  installed: DeviceCredentialInstalled
): void {
  if (
    endpoints.installStatus?.state !== 'committed' ||
    JSON.stringify(endpoints.installStatus.result) !== JSON.stringify(installed)
  ) {
    throw new Error('relay pairing recovery install was not authoritatively committed')
  }
}
