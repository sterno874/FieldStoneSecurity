export type ShellState = {
  lastOpenedAt: string | null
  visitCount: number
  note: string
}

export const DEFAULT_SHELL_STATE: ShellState = {
  lastOpenedAt: null,
  visitCount: 0,
  note: '',
}

export const SHELL_STORAGE_KEY = 'shell'
