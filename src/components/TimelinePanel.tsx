import React, { useRef, useState } from "react";
import { useEditor } from "../EditorContext";
import { Button } from "@/components/ui/button";
import { Upload, Plus, Trash2, Settings2, Video, Scissors } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ChunkCard } from "./ChunkCard";

export function TimelinePanel() {
  const { state, setARoll, setChunks } = useEditor();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isChunkDialogOpen, setIsChunkDialogOpen] = useState(false);
  const [chunkDuration, setChunkDuration] = useState("10");

  const handleARollUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    const videoAttr = document.createElement("video");
    videoAttr.preload = "metadata";
    videoAttr.src = url;

    const processDuration = (duration: number, width: number, height: number) => {
       const finalDuration = Number.isFinite(duration) && duration > 0 ? duration : 30; // fallback just in case
       setARoll({
          fileUrl: url,
          fileName: file.name,
          duration: finalDuration,
          videoWidth: width,
          videoHeight: height,
       });
       // Default chunking
       autoChunk(finalDuration, 10);
    };

    videoAttr.onloadedmetadata = () => {
      const width = videoAttr.videoWidth;
      const height = videoAttr.videoHeight;
      if (videoAttr.duration === Infinity || isNaN(videoAttr.duration)) {
        videoAttr.currentTime = 1e101;
        videoAttr.ontimeupdate = () => {
          videoAttr.ontimeupdate = null;
          const duration = videoAttr.duration;
          videoAttr.currentTime = 0;
          processDuration(duration, width, height);
        };
      } else {
        processDuration(videoAttr.duration, width, height);
      }
    };
  };

  const autoChunk = (duration: number, chunkTime: number) => {
    const chunks = [];
    for (let i = 0; i < duration; i += chunkTime) {
      chunks.push({
        id: uuidv4(),
        startTime: i,
        endTime: Math.min(i + chunkTime, duration),
      });
    }
    setChunks(chunks);
    setIsChunkDialogOpen(false);
  };

  if (!state.aRoll.fileUrl) {
    return (
      <div className="flex flex-col items-center justify-center p-6 h-full text-center">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <Upload className="w-6 h-6 text-gray-500" />
        </div>
        <h2 className="text-lg font-medium mb-2">Start your project</h2>
        <p className="text-sm text-gray-500 mb-6">
          Upload your A-roll video to begin adding B-roll overlays.
        </p>
        <Button onClick={() => fileInputRef.current?.click()}>
          Upload A-Roll
        </Button>
        <input
          type="file"
          accept="video/mp4,video/quicktime,video/webm"
          className="hidden"
          ref={fileInputRef}
          onChange={handleARollUpload}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden min-h-0">
      <div className="px-4 pb-4 border-b border-[#E5E5E5] flex justify-between items-center shrink-0">
        <div>
          <h2 className="font-medium text-sm">A-Roll</h2>
          <p className="text-xs text-gray-500 truncate w-40">
            {state.aRoll.fileName}
          </p>
        </div>
        <Dialog open={isChunkDialogOpen} onOpenChange={setIsChunkDialogOpen}>
          <DialogTrigger
            render={
              <Button variant="outline" size="sm" className="h-8" />
            }
          >
            <Scissors className="w-3 h-3 mr-2" />
            Re-Chunk
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Auto-split Timeline</DialogTitle>
            </DialogHeader>
            <div className="py-4 space-y-4">
              <div className="space-y-2">
                <Label>Split every (seconds)</Label>
                <Input
                  type="number"
                  value={chunkDuration}
                  onChange={(e) => setChunkDuration(e.target.value)}
                  min="1"
                />
              </div>
              <Button
                onClick={() =>
                  autoChunk(
                    state.aRoll.duration,
                    parseFloat(chunkDuration) || 10,
                  )
                }
                className="w-full"
              >
                Apply Chunking
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 z-0">
        <div className="space-y-4">
          {state.chunks.map((chunk) => (
            <ChunkCard key={chunk.id} chunk={chunk} />
          ))}
        </div>
      </div>
    </div>
  );
}
