import { useRef, useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Download, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ChecklistItem } from "./FlightChecklist";

interface RedactedImagePreviewProps {
  imageSrc: string;
  items: ChecklistItem[];
}

const RedactedImagePreview = ({ imageSrc, items }: RedactedImagePreviewProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [showRedacted, setShowRedacted] = useState(true);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;

    ctx.drawImage(img, 0, 0);

    if (!showRedacted) return;

    const redactedItems = items.filter((i) => i.redacted && i.region);

    for (const item of redactedItems) {
      if (!item.region) continue;
      const x = (item.region.x / 100) * canvas.width;
      const y = (item.region.y / 100) * canvas.height;
      const w = (item.region.w / 100) * canvas.width;
      const h = (item.region.h / 100) * canvas.height;

      if (item.type === "Face") {
        // Pixelate faces
        const pixelSize = Math.max(8, Math.floor(w / 8));
        const tempCanvas = document.createElement("canvas");
        tempCanvas.width = w;
        tempCanvas.height = h;
        const tempCtx = tempCanvas.getContext("2d");
        if (tempCtx) {
          tempCtx.drawImage(canvas, x, y, w, h, 0, 0, w, h);
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(tempCanvas, 0, 0, w, h, x, y, w / pixelSize, h / pixelSize);
          ctx.drawImage(canvas, x, y, w / pixelSize, h / pixelSize, x, y, w, h);
          ctx.imageSmoothingEnabled = true;
        }
      } else {
        // Black box for text-based PII
        ctx.fillStyle = "rgba(0, 0, 0, 0.95)";
        ctx.fillRect(x, y, w, h);

        // Add "REDACTED" label
        const fontSize = Math.max(10, Math.min(w * 0.15, 18));
        ctx.fillStyle = "hsl(160, 100%, 45%)";
        ctx.font = `bold ${fontSize}px monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("████", x + w / 2, y + h / 2);
      }
    }
  }, [items, showRedacted]);

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      drawCanvas();
    };
    img.src = imageSrc;
  }, [imageSrc, drawCanvas]);

  useEffect(() => {
    if (imgRef.current) drawCanvas();
  }, [items, showRedacted, drawCanvas]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = "redacted-image.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-2xl overflow-hidden"
    >
      <div className="px-6 py-4 border-b border-border flex items-center justify-between">
        <span className="text-sm font-mono font-semibold tracking-wider uppercase text-foreground">
          Redacted Preview
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowRedacted(!showRedacted)}
            className="gap-1.5 text-xs font-mono"
          >
            {showRedacted ? (
              <>
                <EyeOff className="w-3.5 h-3.5" /> Redacted
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" /> Original
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="p-4">
        <canvas
          ref={canvasRef}
          className="w-full h-auto rounded-lg border border-border"
        />
      </div>

      <div className="px-4 pb-4">
        <Button onClick={handleDownload} className="w-full gap-2 font-mono text-sm h-12">
          <Download className="w-4 h-4" />
          Download Redacted Image
        </Button>
      </div>
    </motion.div>
  );
};

export default RedactedImagePreview;
