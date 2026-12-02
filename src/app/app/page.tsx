import { permanentRedirect } from 'next/navigation'

export default function AppIndex() {
  permanentRedirect('/works#projects')
}
