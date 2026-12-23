import { MailIcon } from "lucide-react"

import { GitHubIcon, LinkedInIcon } from "@/components/icons"
import { SOCIAL } from "@/features/portfolio/data/social-links"
import { USER } from "@/features/portfolio/data/user"

const button =
  "flex items-center gap-3 border border-frame bg-card px-6 py-4 font-pixel text-base transition-colors hover:border-game hover:text-game [&_svg]:size-5"

export function Contact() {
  const email = atob(USER.emailB64)
  return (
    <section id="contato" className="mx-auto max-w-6xl px-4 py-28 sm:py-44">
      <h2 className="scene-rise font-pixel text-[clamp(3rem,10.5vw,8.25rem)] leading-[0.86] tracking-[-0.06em]">
        Bora
        <br />
        conversar?
      </h2>
      <div className="mt-12 flex flex-wrap gap-3">
        <a
          href={`mailto:${email}`}
          className="flex items-center gap-3 border border-game bg-game px-6 py-4 font-pixel text-base text-background transition-colors hover:bg-foreground [&_svg]:size-5"
        >
          <MailIcon aria-hidden />
          {email}
        </a>
        <a
          href={SOCIAL.linkedin.href}
          target="_blank"
          rel="noopener"
          className={button}
        >
          <LinkedInIcon />
          LinkedIn
        </a>
        <a
          href={SOCIAL.github.href}
          target="_blank"
          rel="noopener"
          className={button}
        >
          <GitHubIcon />
          GitHub
        </a>
      </div>
    </section>
  )
}
