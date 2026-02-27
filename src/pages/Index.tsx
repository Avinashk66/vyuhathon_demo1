import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, RotateCcw, Fingerprint } from "lucide-react";
import UploadZone from "@/components/UploadZone";
import ScanningOverlay from "@/components/ScanningOverlay";
import RiskScore from "@/components/RiskScore";
import FlightChecklist, { type ChecklistItem } from "@/components/FlightChecklist";
import ExposureSimulator from "@/components/ExposureSimulator";
import RedactedImagePreview from "@/components/RedactedImagePreview";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type AppState = "upload" | "scanning" | "results";

const Index = () => {
  const [state, setState] = useState<AppState>("upload");
  const [progress, setProgress] = useState(0);
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [scanStage, setScanStage] = useState("Preparing image...");

  const handleFile = useCallback(async (f: File) => {
    if (!f.type.startsWith("image/")) {
      toast.error("Only image files are supported for now.");
      return;
    }

    setState("scanning");
    setProgress(0);
    setScanStage("Reading file...");

    // Convert to base64
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      setImageSrc(dataUrl);

      const base64 = dataUrl.split(",")[1];
      const mimeType = f.type;

      // Animate progress while waiting for AI
      setScanStage("Sending to AI for analysis...");
      setProgress(15);

      const progressInterval = setInterval(() => {
        setProgress((p) => {
          if (p >= 85) return 85; // cap at 85 until real results
          return p + 1;
        });
      }, 150);

      try {
        setScanStage("Detecting PII with AI...");

        const { data, error } = await supabase.functions.invoke("scan-image", {
          body: { imageBase64: base64, mimeType },
        });

        clearInterval(progressInterval);

        if (error) {
          throw new Error(error.message || "Scan failed");
        }

        if (data?.error) {
          throw new Error(data.error);
        }

        const aiItems: ChecklistItem[] = (data?.items || []).map(
          (item: any, i: number) => ({
            id: String(i + 1),
            type: item.type || "Unknown",
            value: item.value || "",
            redactedValue: "████████████",
            confidence: item.confidence || 0.5,
            reasoning: item.reasoning || "",
            severity: item.severity || "medium",
            redacted: item.severity !== "low",
            region: item.region || undefined,
          })
        );

        setProgress(100);
        setScanStage("Analysis complete!");

        setTimeout(() => {
          setState("results");
          setItems(aiItems);
        }, 500);
      } catch (err: any) {
        clearInterval(progressInterval);
        console.error("Scan error:", err);
        toast.error(err.message || "Failed to scan image. Please try again.");
        setState("upload");
        setImageSrc(null);
      }
    };
    reader.readAsDataURL(f);
  }, []);

  const handleToggle = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, redacted: !item.redacted } : item
      )
    );
  };

  const handleReset = () => {
    setState("upload");
    setProgress(0);
    setItems([]);
    setImageSrc(null);
  };

  const riskScore = items.length
    ? Math.round(
        items
          .filter((i) => !i.redacted)
          .reduce(
            (sum, i) =>
              sum + (i.severity === "high" ? 35 : i.severity === "medium" ? 20 : 5),
            0
          )
      )
    : 0;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="container max-w-5xl flex items-center justify-between h-16 px-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center glow-primary">
              <Fingerprint className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-foreground">
                PrivacyDNA
              </h1>
              <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                Privacy Firewall
              </p>
            </div>
          </div>
          {state === "results" && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="gap-2 text-xs font-mono"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              New Scan
            </Button>
          )}
        </div>
      </header>

      <main className="container max-w-5xl px-4 py-10">
        <AnimatePresence mode="wait">
          {state === "upload" && (
            <motion.div
              key="upload"
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center space-y-4 max-w-2xl mx-auto"
              >
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-mono">
                  <Shield className="w-3.5 h-3.5" />
                  AI-Powered Privacy Scanner
                </div>
                <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-foreground leading-tight">
                  Scan before you{" "}
                  <span className="text-gradient-brand">share</span>
                </h2>
                <p className="text-muted-foreground text-lg max-w-lg mx-auto leading-relaxed">
                  Upload any screenshot or document image. PrivacyDNA detects and
                  redacts sensitive data before it reaches the internet.
                </p>
              </motion.div>

              <UploadZone onFileSelect={handleFile} />

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground font-mono"
              >
                <span className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-safe" />
                  AI Vision Analysis
                </span>
                <span className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-safe" />
                  Face Detection
                </span>
                <span className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-safe" />
                  PII Detection
                </span>
                <span className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-safe" />
                  Auto Redaction
                </span>
              </motion.div>
            </motion.div>
          )}

          {state === "scanning" && (
            <motion.div key="scanning" exit={{ opacity: 0 }}>
              <ScanningOverlay fileName={scanStage} progress={progress} />
            </motion.div>
          )}

          {state === "results" && (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              <RiskScore score={riskScore} />

              <div className="grid lg:grid-cols-5 gap-6">
                <div className="lg:col-span-3 space-y-6">
                  {imageSrc && (
                    <RedactedImagePreview imageSrc={imageSrc} items={items} />
                  )}
                  <FlightChecklist items={items} onToggle={handleToggle} />
                </div>
                <div className="lg:col-span-2 space-y-6">
                  <ExposureSimulator items={items} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default Index;
