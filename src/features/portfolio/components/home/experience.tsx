import { Markdown } from "@/components/markdown"
import { EXPERIENCES } from "@/features/portfolio/data/experiences"

import { formatDuration, formatPeriod } from "../../lib/period"
import { PixelTag } from "../window"
import { Section } from "./section"

const AREA = /^- \*\*(.+?):\*\* (.+)$/

/** Splits "- **Area:** what I did" lines from the rest of the description. */
function splitAreas(description = "") {
  const areas: { name: string; text: string }[] = []
  const rest: string[] = []
  for (const line of description.split("\n")) {
    const match = AREA.exec(line)
    if (match) areas.push({ name: match[1], text: match[2] })
    else rest.push(line)
  }
  return { areas, intro: rest.join("\n").trim() }
}

export function Experience() {
  return (
    <Section id="experience" title="Experiência">
      <ol className="space-y-24">
        {EXPERIENCES.map((experience) => (
          <li key={experience.id} id={`experience-${experience.id}`}>
            {experience.positions.map((position) => {
              const { areas, intro } = splitAreas(position.description)
              return (
                <article key={position.id}>
                  <header className="flex flex-wrap items-center gap-x-5 gap-y-3">
                    {experience.companyLogo && (
                      <img
                        src={experience.companyLogo}
                        alt=""
                        className="size-14 object-contain"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="text-2xl/tight font-semibold sm:text-3xl/tight">
                        {experience.companyWebsite ? (
                          <a
                            href={experience.companyWebsite}
                            target="_blank"
                            rel="noopener"
                            className="hover:text-game"
                          >
                            {experience.companyName}
                          </a>
                        ) : (
                          experience.companyName
                        )}
                      </h3>
                      <p className="text-muted-foreground">
                        {position.title}, {experience.location}
                      </p>
                    </div>
                    <p className="font-pixel text-sm text-muted-foreground max-sm:w-full">
                      {formatPeriod(
                        position.employmentPeriod.start,
                        position.employmentPeriod.end
                      )}{" "}
                      <span className="text-foreground">
                        (
                        {formatDuration(
                          position.employmentPeriod.start,
                          position.employmentPeriod.end
                        )}
                        )
                      </span>
                    </p>
                  </header>

                  {intro && (
                    <div className="typeset mt-6 max-w-3xl text-lg [&_li]:ps-0.5 [&_ul]:ps-4">
                      <Markdown>{intro}</Markdown>
                    </div>
                  )}

                  {areas.length > 0 && (
                    <dl className="mt-10 border-t border-frame">
                      {areas.map((area) => (
                        <div
                          key={area.name}
                          className="scene-rise group/area grid gap-x-10 gap-y-2 border-b border-frame py-6 transition-colors hover:bg-card md:grid-cols-[2fr_3fr]"
                        >
                          <dt className="font-pixel text-2xl/tight tracking-tight transition-transform duration-300 group-hover/area:text-game md:group-hover/area:translate-x-3">
                            {area.name}
                          </dt>
                          <dd className="text-muted-foreground group-hover/area:text-foreground first-letter:uppercase md:pr-4">
                            {area.text}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  {position.skills && (
                    <ul className="mt-6 flex flex-wrap gap-1.5">
                      {position.skills.map((skill) => (
                        <li key={skill}>
                          <PixelTag>{skill}</PixelTag>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              )
            })}
          </li>
        ))}
      </ol>
    </Section>
  )
}
