import { motion } from "framer-motion";
import { Shield, ShieldAlert, ShieldCheck, AlertTriangle } from "lucide-react";

interface RiskScoreProps {
  score: number; // 0–100
}

const getRiskLevel = (score: number) => {
  if (score <= 25) return { label: "LOW RISK", color: "text-safe", bg: "bg-safe/10", border: "border-safe/30", glow: "glow-safe", icon: ShieldCheck };
  if (score <= 55) return { label: "MODERATE", color: "text-warning", bg: "bg-warning/10", border: "border-warning/30", glow: "glow-warning", icon: AlertTriangle };
  return { label: "CRITICAL", color: "text-critical", bg: "bg-critical/10", border: "border-critical/30", glow: "glow-critical", icon: ShieldAlert };
};

const RiskScore = ({ score }: RiskScoreProps) => {
  const risk = getRiskLevel(score);
  const Icon = risk.icon;
  const circumference = 2 * Math.PI * 54;
  const strokeOffset = circumference - (score / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`glass-card rounded-2xl p-6 ${risk.border} ${risk.glow}`}
    >
      <div className="flex items-center gap-2 mb-4">
        <Shield className="w-4 h-4 text-muted-foreground" />
        <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
          Privacy Risk Score
        </span>
      </div>

      <div className="flex items-center gap-6">
        {/* Circular gauge */}
        <div className="relative w-32 h-32 shrink-0">
          <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
            <circle cx="60" cy="60" r="54" fill="none" stroke="hsl(var(--secondary))" strokeWidth="8" />
            <motion.circle
              cx="60" cy="60" r="54" fill="none"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: strokeOffset }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className={risk.color}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className={`text-3xl font-bold font-mono ${risk.color}`}
            >
              {score}
            </motion.span>
            <span className="text-[10px] text-muted-foreground font-mono">/100</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold font-mono ${risk.bg} ${risk.color}`}>
            <Icon className="w-3.5 h-3.5" />
            {risk.label}
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {score <= 25
              ? "Minimal sensitive data detected. Safe to share with minor review."
              : score <= 55
              ? "Moderate exposure risk. Review flagged items before sharing."
              : "High exposure risk. Multiple sensitive data points detected that could enable identity theft or fraud."}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default RiskScore;
