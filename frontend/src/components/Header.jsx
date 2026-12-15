import { HeartPulse } from "lucide-react";

function todayLabel() {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date());
  } catch {
    return "";
  }
}

export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-[76px] max-w-[1240px] items-center gap-3.5 px-4 sm:px-6 lg:px-8">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-harbour text-panel ring-1 ring-inset ring-harbour-dark/20">
          <HeartPulse size={21} strokeWidth={2} aria-hidden="true" />
        </div>
        <div className="min-w-0 leading-none">
          <h1 className="font-display text-[26px] leading-none tracking-[-0.01em] text-ink">
            CarePoint
          </h1>
          <p className="mt-1 hidden text-[11.5px] leading-none text-muted min-[380px]:block">
            Patient admission management
          </p>
        </div>
        <div className="ml-auto hidden items-center gap-4 sm:flex">
          <span className="text-[12px] font-medium text-muted">
            {todayLabel()}
          </span>
          <span className="h-4 w-px bg-line" aria-hidden="true" />
          <span className="text-[12px] font-medium text-ink/75">
            Ward register
          </span>
        </div>
      </div>
    </header>
  );
}
