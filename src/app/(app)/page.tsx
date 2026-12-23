import type { Metadata } from "next"
import type { ProfilePage, WithContext } from "schema-dts"

import { JSON_LD_ID } from "@/config/json-ld"
import { JsonLdScript } from "@/lib/json-ld"
import { AnimatedTitle } from "@/components/animated-title"
import { Commits } from "@/features/portfolio/components/home/commits"
import { Contact } from "@/features/portfolio/components/home/contact"
import { Experience } from "@/features/portfolio/components/home/experience"
import { Hero } from "@/features/portfolio/components/home/hero"
import { Projects } from "@/features/portfolio/components/home/projects"
import { Stack } from "@/features/portfolio/components/home/stack"
import { PixelBug } from "@/features/portfolio/components/pixel-bug"
import { Certifications } from "@/features/portfolio/components/sections/certifications"
import { Education } from "@/features/portfolio/components/sections/education"
import { EXPERIENCES } from "@/features/portfolio/data/experiences"
import { PROJECTS } from "@/features/portfolio/data/projects"
import { TECH_STACK } from "@/features/portfolio/data/tech-stack"
import { USER } from "@/features/portfolio/data/user"

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
}

export default function HomePage() {
  return (
    <>
      <JsonLdScript data={getProfilePageJsonLd()} />
      <AnimatedTitle title={USER.displayName} />

      <Hero
        firstName={USER.firstName}
        lastName={USER.lastName}
        intro="Desenvolvedor full stack no Rio de Janeiro. Faço agentes de voz com IA, visão computacional, APIs e apps web, mobile e desktop."
        closing="Gosto de ver o que eu construo funcionando na mão de quem usa."
        orbiters={getOrbiters()}
      />
      <Commits />
      <Projects />
      <Experience />
      <Stack />
      <div className="mx-auto grid max-w-6xl items-start gap-6 px-4 md:grid-cols-[2fr_3fr]">
        <Education />
        <Certifications />
      </div>
      <Contact />
    </>
  )
}

/** Everything circling the hole is real: projects, companies and tools. */
function getOrbiters() {
  const work = [
    ...PROJECTS.map(({ id, title, icon }) => ({ id, label: title, icon })),
    ...EXPERIENCES.map(({ id, companyName, companyLogo }) => ({
      id,
      label: companyName,
      icon: <img src={companyLogo} alt="" />,
    })),
    { id: "bug", label: "bug", icon: <PixelBug className="text-red-500" /> },
  ]
  const tools = TECH_STACK.filter(({ key }) =>
    ["typescript", "python", "react", "nestjs", "electron", "nodejs"].includes(
      key
    )
  ).map(({ key, title, icon }) => ({ id: key, label: title, icon }))

  return work.flatMap((item, index) =>
    tools[index] ? [item, tools[index]] : [item]
  )
}

function getProfilePageJsonLd(): WithContext<ProfilePage> {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": JSON_LD_ID.profilePage,
    dateCreated: new Date(USER.dateCreated).toISOString(),
    dateModified: new Date().toISOString(),
    // Reference the Person defined in the WebSite node (rendered globally in
    // the root layout) so both blocks resolve to the same entity.
    mainEntity: { "@id": JSON_LD_ID.person },
  }
}
