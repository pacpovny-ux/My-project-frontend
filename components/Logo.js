import { CheckCheck } from "lucide-react";

export default function Logo({ light = false, showText = true }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white shadow-sm">
        <CheckCheck className="h-[18px] w-[18px]" />
      </span>
      {showText && <span className={`text-[17px] font-semibold tracking-tight ${light ? "text-white" : "text-ink"}`}>TaskFlow</span>}
    </div>
  );
}
