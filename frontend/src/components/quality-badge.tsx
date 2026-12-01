import type { MoveClassification } from "@/lib/types";

export function QualityBadge({
  classification,
  compact = false,
}: {
  classification: MoveClassification;
  compact?: boolean;
}) {
  return (
    <span className={`quality-badge ${classification.toLowerCase()}${compact ? " compact" : ""}`}>
      {classification}
    </span>
  );
}
