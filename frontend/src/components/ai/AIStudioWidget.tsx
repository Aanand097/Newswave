import {
  FileScan,
  ShieldAlert,
  Sparkles,
  Volume2,
  ArrowUpRight,
} from "lucide-react";

interface AIStudioWidgetProps {
  onSelectTool: (toolName: string, description: string) => void;
}

const AI_TOOLS = [
  {
    id: "explain",
    name: "AI News Explanation",
    subtitle: "Simplify complex policy & civic reports",
    icon: Sparkles,
    badge: "Bilingual",
  },
  {
    id: "ocr",
    name: "Nepali-English Newspaper OCR",
    subtitle: "Extract Devanagari & English print scans",
    icon: FileScan,
    badge: "Custom AI",
  },
  {
    id: "tts",
    name: "News Presenter",
    subtitle: "Listen in natural Nepali & English voice",
    icon: Volume2,
    badge: "Audio TTS",
  },
  {
    id: "misleading",
    name: "Misleading Content Detection",
    subtitle: "Flag suspicious claims for verification",
    icon: ShieldAlert,
    badge: "Fact Check",
  },
];

export function AIStudioWidget({ onSelectTool }: AIStudioWidgetProps) {
  return (
    <section
      aria-label="NewsWave AI Studio"
      className="rounded-2xl border border-indigo-200/70 bg-gradient-to-br from-wave-lavender via-white to-wave-softBlue p-4 shadow-card"
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-wave-blue shadow-sm">
            <Sparkles className="h-3 w-3 text-wave-orange" />
            AI-Assisted
          </span>
          <h2 className="mt-2 text-base font-bold tracking-tight text-wave-navy">
            NewsWave AI Studio
          </h2>
          <p className="text-xs text-wave-muted">
            Smart tools for reading, verifying &amp; digitizing news
          </p>
        </div>
      </div>

      <div className="space-y-2">
        {AI_TOOLS.map((tool) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() =>
                onSelectTool(
                  tool.name,
                  `${tool.name} is an upcoming AI module in the Python/FastAPI AI service (currently in health-check bootstrap stage).`,
                )
              }
              className="group flex w-full items-center gap-3 rounded-xl border border-white/80 bg-white/85 p-2.5 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-wave-blue/30 hover:bg-white hover:shadow-soft"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-wave-softBlue to-wave-lavender text-wave-blue transition group-hover:from-wave-blue group-hover:to-indigo-600 group-hover:text-white">
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-xs font-semibold text-wave-navy">
                    {tool.name}
                  </span>
                </div>
                <p className="truncate text-[11px] text-wave-muted">
                  {tool.subtitle}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-wave-muted">
                  {tool.badge}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-wave-muted transition group-hover:text-wave-blue" />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
