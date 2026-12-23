import dynamic from "next/dynamic"

import { BinaryField } from "@/components/binary-field"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { SmoothScroll } from "@/components/smooth-scroll"

const ScrollToTop = dynamic(() =>
  import("@/components/scroll-to-top").then((mod) => mod.ScrollToTop)
)

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    // References:
    // - https://base-ui.com/react/overview/quick-start#portals
    // - https://base-ui.com/react/overview/quick-start#ios-26-safari
    <>
      <SmoothScroll />
      <BinaryField />
      <div className="relative isolate">
        <SiteHeader />
        <main className="max-w-screen overflow-x-clip">{children}</main>
        <SiteFooter />
        <ScrollToTop />
      </div>
    </>
  )
}
