export const onHostDisabling =
  (_listener: (hostId: string) => void): (() => void) =>
  () => {}

export const setHostDisabled = (_hostId: string, _disabled: boolean): Promise<void> =>
  Promise.resolve()
