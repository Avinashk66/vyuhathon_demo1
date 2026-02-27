import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { Upload, Shield, FileImage, FileText, Music } from "lucide-react";

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
}

const UploadZone = ({ onFileSelect }: UploadZoneProps) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files?.[0]) {
        onFileSelect(e.dataTransfer.files[0]);
      }
    },
    [onFileSelect]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) onFileSelect(e.target.files[0]);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.3 }}
    >
      <label
        htmlFor="file-upload"
        className={`relative flex flex-col items-center justify-center w-full min-h-[280px] rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-300 ${
          isDragging
            ? "border-primary bg-primary/5 glow-primary"
            : "border-border hover:border-primary/50 hover:bg-card/50"
        }`}
        onDragEnter={handleDragIn}
        onDragLeave={handleDragOut}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          id="file-upload"
          type="file"
          className="hidden"
          accept="image/*,application/pdf,.doc,.docx,.txt,.mp3,.wav,.m4a"
          onChange={handleInputChange}
        />

        <motion.div
          animate={isDragging ? { scale: 1.1 } : { scale: 1 }}
          className="flex flex-col items-center gap-5 p-8"
        >
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl bg-secondary flex items-center justify-center">
              <Upload className="w-8 h-8 text-primary" />
            </div>
            <motion.div
              className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
            />
          </div>

          <div className="text-center space-y-2">
            <p className="text-lg font-semibold text-foreground">
              Drop your file here or{" "}
              <span className="text-primary">browse</span>
            </p>
            <p className="text-sm text-muted-foreground">
              Scan before you share — catch what you'd miss
            </p>
          </div>

          <div className="flex gap-6 text-muted-foreground">
            <div className="flex items-center gap-1.5 text-xs">
              <FileImage className="w-4 h-4" />
              <span>Images</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <FileText className="w-4 h-4" />
              <span>Documents</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <Music className="w-4 h-4" />
              <span>Audio</span>
            </div>
          </div>
        </motion.div>
      </label>
    </motion.div>
  );
};

export default UploadZone;
