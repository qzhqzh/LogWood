import { JsonLd } from '@/components/json-ld'
import { buildWebSite } from '@/shared/seo'
import { GalleryExperience } from './gallery/room/experience'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: { absolute: 'LogWood — Web design & visual studies' },
  description: 'LogWood 的交互设计、视觉研究与个人创作。',
  alternates: { canonical: '/' },
}

export default function Home() {
  return <><JsonLd value={buildWebSite()} /><GalleryExperience showIntro /></>
}
