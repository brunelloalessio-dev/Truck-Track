/** Identificatore univoco, ordinabile per data di creazione. */
export function newId(prefix = ''): string {
  const time = Date.now().toString(36)
  const rand = Math.random().toString(36).slice(2, 8)
  return `${prefix}${prefix ? '_' : ''}${time}${rand}`
}

export function nowIso(): string {
  return new Date().toISOString()
}
