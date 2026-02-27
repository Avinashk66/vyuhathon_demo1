import { motion } from "framer-motion";
import { AlertTriangle, Link, Phone, MapPin, CreditCard, User } from "lucide-react";
import type { ChecklistItem } from "./FlightChecklist";

interface ExposureSimulatorProps {
  items: ChecklistItem[];
}

const threatScenarios = [
  {
    combo: ["Phone Number", "Home Address"],
    title: "Targeted Phishing + Physical Stalking",
    description:
      "A bad actor could use your phone number to send convincing phishing SMS messages referencing your home address, making the attack appear legitimate. Combined, these enable SIM swap fraud and physical stalking.",
    severity: "high" as const,
    icon: Phone,
  },
  {
    combo: ["Credit Card", "Full Name"],
    title: "Financial Fraud",
    description:
      "Partial card details combined with your full name can be used to attempt card-not-present fraud, social engineer bank customer support, or create fake accounts in your name.",
    severity: "high" as const,
    icon: CreditCard,
  },
  {
    combo: ["Email Address", "Phone Number"],
    title: "Account Takeover Risk",
    description:
      "Email and phone together are the two most common 2FA recovery methods. A bad actor could initiate password resets on your accounts and intercept verification codes.",
    severity: "medium" as const,
    icon: Link,
  },
  {
    combo: ["Face", "Full Name"],
    title: "Deepfake & Impersonation",
    description:
      "A clear face photo paired with your name can be used to create deepfake videos, fake social media profiles, or bypass facial recognition systems.",
    severity: "medium" as const,
    icon: User,
  },
  {
    combo: ["Home Address"],
    title: "Physical Privacy Breach",
    description:
      "Your home address alone can be used for doxxing, unwanted deliveries, or as a starting point for social engineering attacks against you or your family.",
    severity: "low" as const,
    icon: MapPin,
  },
];

const sevMap = {
  low: { bg: "bg-safe/10", border: "border-safe/20", text: "text-safe" },
  medium: { bg: "bg-warning/10", border: "border-warning/20", text: "text-warning" },
  high: { bg: "bg-critical/10", border: "border-critical/20", text: "text-critical" },
};

const ExposureSimulator = ({ items }: ExposureSimulatorProps) => {
  const activeTypes = items.filter((i) => !i.redacted).map((i) => i.type);

  const activeThreats = threatScenarios.filter((t) =>
    t.combo.every((c) => activeTypes.includes(c))
  );

  if (activeThreats.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="glass-card rounded-2xl p-6 border-safe/20"
      >
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className="w-4 h-4 text-muted-foreground" />
          <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
            Exposure Simulator
          </span>
        </div>
        <p className="text-sm text-safe font-medium">
          All detected threats are neutralized. Your redactions eliminate known attack vectors.
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-2xl p-6"
    >
      <div className="flex items-center gap-2 mb-5">
        <AlertTriangle className="w-4 h-4 text-warning" />
        <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
          Data Exposure Impact Simulator
        </span>
      </div>

      <div className="space-y-3">
        {activeThreats.map((threat, i) => {
          const sev = sevMap[threat.severity];
          const Icon = threat.icon;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`rounded-xl p-4 border ${sev.bg} ${sev.border}`}
            >
              <div className="flex items-start gap-3">
                <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${sev.text}`} />
                <div>
                  <p className={`text-sm font-semibold ${sev.text}`}>{threat.title}</p>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    {threat.description}
                  </p>
                  <div className="flex gap-1.5 mt-2">
                    {threat.combo.map((c) => (
                      <span
                        key={c}
                        className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};

export default ExposureSimulator;
