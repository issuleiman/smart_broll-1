import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEditor } from "../EditorContext";
import { Download, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export function ExportDialog() {
  const { state } = useEditor();
  const [isOpen, setIsOpen] = useState(false);
  const [resolution, setResolution] = useState("1920x1080");
  const [format, setFormat] = useState("mp4");
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);

  const startExport = async () => {
    setIsExporting(true);
    setProgress(0);

    // Simulate export process
    for (let i = 0; i <= 100; i += 5) {
      setProgress(i);
      await new Promise((resolve) => setTimeout(resolve, 150));
    }

    setIsExporting(false);
    setIsOpen(false);
    alert(
      "Export completed! (This is a generic simulation, actual FFmpeg WASM requires SharedArrayBuffer configuration)",
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger
        render={
          <Button
            variant="default"
            className="bg-black text-white hover:bg-gray-800"
            disabled={!state.aRoll.fileUrl}
          />
        }
      >
        <Download className="w-4 h-4 mr-2" /> Export
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Export Video</DialogTitle>
        </DialogHeader>

        {isExporting ? (
          <div className="py-6 flex flex-col items-center justify-center space-y-4">
            <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            <h3 className="font-medium text-lg">Rendering Video</h3>
            <p className="text-sm text-gray-500 text-center px-4 mb-2">
              Processing overlays and preserving original audio...
            </p>
            <Progress value={progress} className="w-full" />
            <span className="text-sm text-gray-500">{progress}%</span>
          </div>
        ) : (
          <div className="py-4 space-y-6">
            <div className="space-y-2">
              <Label>Resolution</Label>
              <Select value={resolution} onValueChange={setResolution}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1920x1080">
                    1920x1080 (Landscape)
                  </SelectItem>
                  <SelectItem value="1080x1920">
                    1080x1920 (Portrait)
                  </SelectItem>
                  <SelectItem value="1080x1080">1080x1080 (Square)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Format</Label>
              <Select value={format} onValueChange={setFormat}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mp4">MP4 (H.264)</SelectItem>
                  <SelectItem value="webm">WEBM</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="pt-4">
              <Button
                onClick={startExport}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              >
                Start Render
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
