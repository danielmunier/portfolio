import { Suspense } from "react"

import { cn } from "@/lib/utils"
import { getGitHubContributions } from "@/features/portfolio/data/github-contributions"
import { USER } from "@/features/portfolio/data/user"

import { GameScreen } from "../game-screen"
import {
  GitHubContributionFallback,
  GitHubContributionGraph,
} from "../github-contributions/graph"
import { panel, Section } from "./section"

/** The bug arena next to what gets committed while it bounces. */
export function Commits() {
  const contributions = getGitHubContributions()

  return (
    <Section id="commits" title="Commits">
      <div className="grid gap-6 md:grid-cols-[2fr_3fr]">
        <div className={cn(panel, "p-4")}>
          <GameScreen avatar={USER.avatar} name={USER.displayName} />
        </div>
        <div
          className={cn(
            panel,
            "flex min-w-0 flex-col justify-center p-4 empty:hidden sm:p-6"
          )}
        >
          <Suspense fallback={<GitHubContributionFallback />}>
            <GitHubContributionGraph contributions={contributions} />
          </Suspense>
        </div>
      </div>
    </Section>
  )
}
