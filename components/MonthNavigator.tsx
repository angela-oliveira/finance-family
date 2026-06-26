import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { compLabel, shiftComp } from "@/lib/competencia";
import { btnGhost } from "@/components/ui";
import { cn } from "@/lib/utils";

type MonthNavigatorProps = {
  comp: string;
  pathname: string;
  className?: string;
};

export function MonthNavigator({ comp, pathname, className }: MonthNavigatorProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-lg border bg-card p-1 shadow-sm",
        className,
      )}
    >
      <Link
        href={{ pathname, query: { mes: shiftComp(comp, -1) } }}
        className={cn(btnGhost, "border-0 px-2 py-1.5")}
        aria-label="Mês anterior"
      >
        <ChevronLeft className="size-4" />
      </Link>
      <span className="min-w-36 px-2 text-center text-sm font-semibold capitalize">
        {compLabel(comp)}
      </span>
      <Link
        href={{ pathname, query: { mes: shiftComp(comp, 1) } }}
        className={cn(btnGhost, "border-0 px-2 py-1.5")}
        aria-label="Próximo mês"
      >
        <ChevronRight className="size-4" />
      </Link>
    </div>
  );
}
