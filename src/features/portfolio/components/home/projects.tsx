import { addQueryParams, urlToName } from "@/utils/url"
import { ArrowUpRightIcon } from "lucide-react"

import { UTM_PARAMS } from "@/config/site"
import { cn } from "@/lib/utils"
import { Markdown } from "@/components/markdown"
import { PROJECTS } from "@/features/portfolio/data/projects"

import { formatPeriod } from "../../lib/period"
import { PixelTag } from "../window"
import { panel, Section } from "./section"

/** Each project sticks under the header and the next one slides over it. */
export function Projects() {
  return (
    <Section id="projects" title="Projetos">
      <ul className="space-y-6">
        {PROJECTS.map((project) => (
          <li
            key={project.id}
            className={cn(
              panel,
              "group/project relative grid bg-card transition-colors hover:border-game md:sticky md:top-[calc(var(--header-height)+1.5rem)] md:min-h-104 md:grid-cols-[2fr_3fr]"
            )}
          >
            <div className="grid place-items-center overflow-hidden border-frame bg-background bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[14px_14px] p-8 max-md:border-b md:border-r [&_img]:size-28 [&_img]:object-contain [&_img]:transition-transform [&_img]:duration-500 group-hover/project:[&_img]:scale-110 md:[&_img]:size-44">
              {project.icon}
            </div>

            <div className="flex flex-col p-5 sm:p-8">
              <p className="font-pixel text-xs text-muted-foreground">
                {formatPeriod(project.period.start, project.period.end)}
              </p>
              <h3 className="mt-2 font-pixel text-3xl/none tracking-tight group-hover/project:text-game sm:text-4xl/none">
                {project.title}
              </h3>
              {project.description && (
                <div className="typeset typeset-description mt-5 [&_li]:ps-0.5 [&_ul]:ps-3.5">
                  <Markdown>{project.description}</Markdown>
                </div>
              )}
              <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-6">
                <div className="flex flex-1 flex-wrap gap-1.5">
                  {project.skills.map((skill) => (
                    <PixelTag key={skill}>{skill}</PixelTag>
                  ))}
                </div>
                {project.link && (
                  <a
                    href={addQueryParams(project.link, UTM_PARAMS)}
                    target="_blank"
                    rel="noopener"
                    // Stretched over the card, so the whole card opens the site.
                    className="inline-flex items-center gap-1 font-pixel text-sm text-game group-hover/project:underline after:absolute after:inset-0"
                  >
                    {urlToName(project.link).replace(/^www\./, "")}
                    <ArrowUpRightIcon aria-hidden className="size-4" />
                  </a>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  )
}
