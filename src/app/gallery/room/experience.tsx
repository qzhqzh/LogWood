import { GALLERY_STYLES } from '@/content/gallery-styles'
import GalleryRoom from './GalleryRoom'
import SequenceIntro from './SequenceIntro'

const works = GALLERY_STYLES.map(({ slug, title, medium, imageUrl }) => ({
  slug, title: title[0] + title.slice(1).toLowerCase(), medium, imageUrl,
}))

export function GalleryExperience({ showIntro }: { showIntro: boolean }) {
  return <main lang="en">{showIntro && <SequenceIntro />}<GalleryRoom works={works} /></main>
}
