import { useMemo, type CSSProperties } from 'react'
import { Reveal } from '@/components/motion'
import { useGalleryColumns } from '@/hooks/useGalleryColumns'
import { distribute, type MasonryColumn } from '@/lib/masonry'
import type { GalleryPhoto } from '@/lib/photography'
import { PhotoCard } from './PhotoCard'

/**
 * The composition. Columns are deliberately unequal in width and start at different heights,
 * so the gallery reads as a hung exhibition rather than a grid.
 * `offset` is the column's head start, in column-widths.
 */
const layouts: Record<1 | 2 | 3, MasonryColumn[]> = {
  1: [{ width: 1, offset: 0 }],
  2: [
    { width: 1.12, offset: 0 },
    { width: 1, offset: 0.14 },
  ],
  3: [
    { width: 1.3, offset: 0 },
    { width: 1, offset: 0.22 },
    { width: 0.82, offset: 0.08 },
  ],
}

type Align = 'start' | 'center' | 'end'

interface Rhythm {
  /** Width of the photograph as a share of its column. */
  scale: number
  /** Where it sits when narrower than the column. */
  align: Align
  /** Multiplies the vertical gap above it. */
  space: number
}

/** Repeats down the gallery. Varies each photograph's width, position and breathing room. */
const rhythm: Rhythm[] = [
  { scale: 1, align: 'start', space: 1 },
  { scale: 0.84, align: 'end', space: 1.35 },
  { scale: 0.92, align: 'start', space: 0.8 },
  { scale: 1, align: 'center', space: 1.2 },
  { scale: 0.78, align: 'end', space: 1 },
  { scale: 1, align: 'start', space: 1.5 },
]

/** On a phone the single column alternates sides instead: portraits step in, landscapes run full width. */
function placementFor(item: GalleryPhoto, index: number, columns: 1 | 2 | 3): Rhythm {
  if (columns === 1) {
    return item.orientation === 'portrait'
      ? { scale: 0.8, align: index % 2 === 0 ? 'start' : 'end', space: 1 }
      : { scale: 1, align: 'start', space: 1 }
  }
  return rhythm[index % rhythm.length]
}

const marginFor = (align: Align): CSSProperties =>
  align === 'start' ? {} : align === 'end' ? { marginLeft: 'auto' } : { marginInline: 'auto' }

/** Rough height of a wall label, in container widths, so the column balancing accounts for it. */
const LABEL = 0.03
const GAP = 0.06

interface PhotoGalleryProps {
  photos: GalleryPhoto[]
  onOpen: (index: number) => void
}

/**
 * Asymmetric masonry. Each photograph goes into the currently shortest column, using its known
 * proportions, so the layout is final on first paint (no measuring, no jumping as images load).
 * Desktop 3 columns, tablet 2, mobile 1.
 */
export function PhotoGallery({ photos, onOpen }: PhotoGalleryProps) {
  const columnCount = useGalleryColumns()
  const columns = layouts[columnCount]

  const placement = useMemo(
    () =>
      distribute(photos.length, columns, (index, columnWidth) => {
        const { scale, space } = placementFor(photos[index], index, columnCount)
        return (columnWidth * scale) / photos[index].aspect + LABEL + GAP * space
      }),
    [photos, columns, columnCount],
  )

  return (
    <div
      role="list"
      aria-label="Photography"
      className="grid items-start gap-x-gutter"
      style={{ gridTemplateColumns: columns.map((column) => `${column.width}fr`).join(' ') }}
    >
      {placement.map((indexes, columnIndex) => (
        <div
          key={columnIndex}
          className="flex min-w-0 flex-col"
          // offset is in column-widths; percentage padding is measured against the column width
          style={{ paddingTop: `${columns[columnIndex].offset * 100}%` }}
        >
          {indexes.map((photoIndex, position) => {
            const item = photos[photoIndex]
            const { scale, align, space } = placementFor(item, photoIndex, columnCount)
            return (
              <div
                key={item.photo.id}
                role="listitem"
                data-photo-id={item.photo.id}
                style={{
                  width: `${scale * 100}%`,
                  marginTop: position === 0 ? 0 : `calc(var(--spacing-block) * ${space})`,
                  ...marginFor(align),
                }}
              >
                <Reveal delay={Math.min(position, 2) * 0.08}>
                  <PhotoCard item={item} onSelect={() => onOpen(photoIndex)} />
                </Reveal>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
