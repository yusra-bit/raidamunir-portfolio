import { Reveal, Stagger, StaggerItem } from '@/components/motion'
import { Label } from '@/components/ui'
import { about } from '@/data/about'

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Right-hand column: heading, biography, labelled facts, then the specialties as a quiet list.
 * Any part whose content is left empty in src/data/about.ts is simply not drawn.
 */
export function AboutDetails() {
  const hasIntro = Boolean(about.heading) || about.biography.length > 0

  return (
    <div className="flex flex-col gap-12 md:gap-14">
      {hasIntro && (
        <div className="flex flex-col gap-6">
          {about.heading && (
            <Reveal as="h3" className="text-title uppercase text-paper">
              {about.heading}
            </Reveal>
          )}
          {about.biography.length > 0 && (
            <Stagger className="flex flex-col gap-5" gap={0.1}>
              {about.biography.map((paragraph) => (
                <StaggerItem key={paragraph} as="p" className="max-w-[34rem] text-body text-soft">
                  {paragraph}
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </div>
      )}

      {about.details.length > 0 && (
        <Stagger as="dl" className="grid gap-y-6 border-t pt-8" gap={0.1}>
          {about.details.map((item) => (
            <StaggerItem key={item.term} className="grid gap-2 md:grid-cols-[7rem_1fr] md:gap-6">
              <dt>
                <Label>{item.term}</Label>
              </dt>
              <dd className="flex max-w-[28rem] flex-col gap-1 text-small text-paper">
                {(Array.isArray(item.value) ? item.value : [item.value]).map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </dd>
            </StaggerItem>
          ))}
        </Stagger>
      )}

      {about.specialties.length > 0 && (
        <div className="flex flex-col gap-5">
          {about.specialtiesHeading && (
            <Reveal as="h4" variant="fade" className="text-label uppercase text-soft">
              {about.specialtiesHeading}
            </Reveal>
          )}
          <Stagger as="ul" className="border-t" gap={0.08}>
            {about.specialties.map((name, index) => (
              <StaggerItem
                key={name}
                as="li"
                className="group flex items-baseline justify-between gap-6 border-b py-4"
              >
                <span className="text-title text-paper transition-transform duration-500 ease-cinematic motion-safe:group-hover:translate-x-2">
                  {name}
                </span>
                <Label>{pad(index + 1)}</Label>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      )}
    </div>
  )
}
