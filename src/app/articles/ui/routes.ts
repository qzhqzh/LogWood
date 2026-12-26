export const notesUrl = '/articles/ui/notes'
export const motionUrl = '/articles/ui/motion'
export const typeUrl = '/articles/ui/type'

export function noteLink(id: string) {
  return notesUrl + '#item-' + id
}

export function trialLink(id: string) {
  return (id.startsWith('t') ? typeUrl : motionUrl) + '#' + id
}
