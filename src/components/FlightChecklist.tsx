import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, X, Eye, EyeOff, ChevronDown, ChevronUp } from "lucide-react";

export interface ChecklistItem {
  id: string;
  type: string;
  value: string;
  redactedValue: string;
  confidence: number;
  reasoning: string;
  severity: "low" | "medium" | "high";
  redacted: boolean;
  region?: { x: number; y: number; w: number; h: number };
}

interface FlightChecklistProps {
  items: ChecklistItem[];
  onToggle: (id: string) => void;
}

const severityStyles = {
  low: { dot: "bg-safe", text: "text-safe", badge: "bg-safe/10 text-safe" },
  medium: { dot: "bg-warning", text: "text-warning", badge: "bg-warning/10 text-warning" },
  high: { dot: "bg-critical", text: "text-critical", badge: "bg-critical/10 text-critical" },
};

const FlightChecklist = ({ items, onToggle }: FlightChecklistProps) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-2xl overflow-hidden"
    >
      <div className="px-6 py-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse-glow" />
          <span className="text-sm font-mono font-semibold tracking-wider uppercase text-foreground">
            Pre-Flight Checklist
          </span>
        </div>
        <span className="text-xs font-mono text-muted-foreground">
          {items.filter((i) => i.redacted).length}/{items.length} redacted
        </span>
      </div>

      <div className="divide-y divide-border">
        {items.map((item, index) => {
          const sev = severityStyles[item.severity];
          const isExpanded = expandedId === item.id;

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.08 }}
              className="group"
            >
              <div className="flex items-center gap-4 px-6 py-3.5">
                {/* Toggle */}
                <button
                  onClick={() => onToggle(item.id)}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-all ${
                    item.redacted
                      ? "bg-primary/20 text-primary"
                      : "bg-secondary text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {item.redacted ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>

                {/* Severity dot */}
                <div className={`w-2 h-2 rounded-full shrink-0 ${sev.dot}`} />

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-semibold uppercase tracking-wide text-muted-foreground">
                      {item.type}
                    </span>
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${sev.badge}`}>
                      {Math.round(item.confidence * 100)}%
                    </span>
                  </div>
                  <p className="text-sm font-mono mt-0.5 truncate">
                    {item.redacted ? (
                      <span className="text-muted-foreground">{item.redactedValue}</span>
                    ) : (
                      <span className={sev.text}>{item.value}</span>
                    )}
                  </p>
                </div>

                {/* Expand */}
                <button
                  onClick={() => setExpandedId(isExpanded ? null : item.id)}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 pb-4 pl-20">
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        <span className="font-semibold text-foreground">AI Reasoning: </span>
                        {item.reasoning}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};

export default FlightChecklist;
