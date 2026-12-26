import { peekSettledHostList } from './host-list-load-sharing'
import { mutateStoredHosts } from './host-list-mutation-queue'

const disabling = new Set<string>()
const disableListeners = new Set<(hostId: string) => void>()

export function onHostDisabling(listener: (hostId: string) => void): () => void {
  disableListeners.add(listener)
  return () => disableListeners.delete(listener)
}

export function isHostDisabled(hostId: string): boolean {
  const catalog = peekSettledHostList()?.catalog
  return disabling.has(hostId) || !!catalog?.find((host) => host.id === hostId)?.disabled
}

export async function setHostDisabled(hostId: string, disabled: boolean): Promise<void> {
  try {
    if (disabled) {
      disabling.add(hostId)
      for (const listener of disableListeners) {
        listener(hostId)
      }
    }
    await mutateStoredHosts((hosts) =>
      hosts.map((host) => (host.id === hostId ? { ...host, disabled } : host))
    )
  } finally {
    disabling.delete(hostId)
  }
}
