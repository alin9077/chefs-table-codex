import { ModeToggle } from "@/components/ui/mode-toggle"

export function SiteFooter() {
  return (
    <footer className="py-6 md:px-8 md:py-0">
      <div className="container flex flex-col items-center justify-center gap-4 md:h-24 md:flex-row">
        <ModeToggle />
        <div id="footer-actions" className="flex items-center gap-2" />
      </div>
    </footer>
  )
}

