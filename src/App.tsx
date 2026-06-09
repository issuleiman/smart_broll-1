import React from "react";
import { EditorProvider } from "./EditorContext";
import { TimelinePanel } from "./components/TimelinePanel";
import { PreviewPanel } from "./components/PreviewPanel";
import { TooltipProvider } from "@/components/ui/tooltip";

export default function App() {
  return (
    <EditorProvider>
      <TooltipProvider>
        <div className="flex h-screen w-full bg-[#FFFFFF] text-[#111111] overflow-hidden font-sans">
          {/* Timeline Panel (25%) */}
          <div className="w-[25%] h-full border-r border-[#E5E5E5] bg-[#F8F8F8] flex flex-col pt-4 min-h-0">
            <TimelinePanel />
          </div>

          {/* Preview Panel (75%) */}
          <div className="w-[75%] h-full flex flex-col bg-white min-h-0">
            <PreviewPanel />
          </div>
        </div>
      </TooltipProvider>
    </EditorProvider>
  );
}
