import { motion } from "framer-motion";

interface ScanningOverlayProps {
  fileName: string;
  progress: number;
}

const stages = [
  "Extracting text with OCR...",
  "Detecting faces and objects...",
  "Scanning for PII patterns...",
  "Analyzing contextual sensitivity...",
  "Calculating exposure risk...",
];

const ScanningOverlay = ({ fileName, progress }: ScanningOverlayProps) => {
  const stageIndex = Math.min(
    Math.floor(progress / 20),
    stages.length - 1
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center py-16 gap-8"
    >
      {/* Scanner animation */}
      <div className="relative w-48 h-48 rounded-2xl bg-secondary border border-border overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="text-xs text-muted-foreground font-mono truncate max-w-[160px] px-4">
            {fileName}
          </p>
        </div>
        <motion.div
          className="absolute left-0 right-0 h-1 bg-primary scan-line"
          style={{ height: "40%" }}
          animate={{ top: ["-40%", "100%"] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
        />
      </div>

      {/* Progress */}
      <div className="w-full max-w-sm space-y-3">
        <div className="flex justify-between text-xs font-mono">
          <span className="text-primary">{stages[stageIndex]}</span>
          <span className="text-muted-foreground">{Math.round(progress)}%</span>
        </div>
        <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-primary"
            style={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default ScanningOverlay;
