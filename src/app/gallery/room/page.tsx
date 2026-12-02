import type { Metadata } from 'next'
import { GalleryExperience } from './experience'

export const metadata: Metadata = {
  title: { absolute: 'Gallery — LogWood' },
  description: 'Explore the LogWood collection of visual studies in a moonlit observatory.',
  alternates: { canonical: '/gallery/room' },
}

export default function GalleryRoomPage({ searchParams }: { searchParams: { entry?: string } }) {
  return <GalleryExperience showIntro={searchParams.entry === 'sequence'} />
}
