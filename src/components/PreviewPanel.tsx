import React, { useEffect, useRef, useState } from "react";
import { useEditor } from "../EditorContext";
import { Play, Pause, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "motion/react";
import { Slider } from "@/components/ui/slider";
import { ExportDialog } from "./ExportDialog";

function useDragPan(
  initialPanX = 50,
  initialPanY = 50,
  onPanChange?: (x: number, y: number) => void
) {
  const [pan, setPan] = useState({ x: initialPanX, y: initialPanY });
  const isDragging = useRef(false);
  const startPos = useRef({ x: 0, y: 0 });
  const startPan = useRef({ x: 0, y: 0 });

  useEffect(() => {
    setPan({ x: initialPanX ?? 50, y: initialPanY ?? 50 });
  }, [initialPanX, initialPanY]);

  const onPointerDown = (e: React.PointerEvent) => {
    isDragging.current = true;
    startPos.current = { x: e.clientX, y: e.clientY };
    startPan.current = { ...pan };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current) return;
    const dx = e.clientX - startPos.current.x;
    const dy = e.clientY - startPos.current.y;
    const el = e.target as HTMLElement;
    const { width, height } = el.getBoundingClientRect();
    
    // Dragging right -> moves image right -> objectPosition x decreases
    const nextX = Math.max(0, Math.min(100, startPan.current.x - (dx / (width || 300)) * 100));
    const nextY = Math.max(0, Math.min(100, startPan.current.y - (dy / (height || 300)) * 100));
    setPan({ x: nextX, y: nextY });
  };

  const onPointerUp = (e: React.PointerEvent, onClick?: () => void) => {
    if (!isDragging.current) return;
    isDragging.current = false;
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    
    const dx = e.clientX - startPos.current.x;
    const dy = e.clientY - startPos.current.y;
    const dist = Math.sqrt(dx*dx + dy*dy);
    
    if (dist > 5 && onPanChange) {
      onPanChange(pan.x, pan.y);
    } else if (dist <= 5 && onClick) {
      onClick();
    }
  };

  return { pan, onPointerDown, onPointerMove, onPointerUp };
}

function DraggableVideo({
  src,
  style,
  className,
  panX = 50,
  panY = 50,
  onPanChange,
  onClick,
  onTimeUpdate,
  onDurationChange,
  onEnded,
  muted,
  playsInline,
  videoRef
}: {
  src: string;
  style?: React.CSSProperties;
  className?: string;
  panX?: number;
  panY?: number;
  onPanChange?: (x: number, y: number) => void;
  onClick?: () => void;
  onTimeUpdate?: (e: React.SyntheticEvent<HTMLVideoElement, Event>) => void;
  onDurationChange?: (e: React.SyntheticEvent<HTMLVideoElement, Event>) => void;
  onEnded?: () => void;
  muted?: boolean;
  playsInline?: boolean;
  videoRef?: React.Ref<HTMLVideoElement>;
}) {
  const { pan, onPointerDown, onPointerMove, onPointerUp } = useDragPan(panX, panY, onPanChange);

  return (
    <video
      ref={videoRef}
      src={src}
      className={className}
      style={{
        ...style,
        objectPosition: `${pan.x}% ${pan.y}%`,
        cursor: "grab",
        touchAction: "none"
      }}
      onTimeUpdate={onTimeUpdate}
      onDurationChange={onDurationChange}
      onEnded={onEnded}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => onPointerUp(e, onClick)}
      muted={muted}
      playsInline={playsInline}
    />
  );
}

function DraggableMediaOverlay({
  overlay,
  chunkId,
  updateMediaOverlay,
}: {
  key?: React.Key;
  overlay: any;
  chunkId: string;
  updateMediaOverlay: (cId: string, oId: string, updates: any) => void;
}) {
  const isDragging = useRef(false);
  const startPos = useRef({ x: 0, y: 0 });
  const startOffsets = useRef({ x: 0, y: 0 });

  const onPointerDown = (e: React.PointerEvent) => {
    isDragging.current = true;
    startPos.current = { x: e.clientX, y: e.clientY };
    startOffsets.current = { x: overlay.positionX, y: overlay.positionY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current) return;
    const parentContainer = (e.target as HTMLElement).parentElement;
    if (!parentContainer) return;
    const { width, height } = parentContainer.getBoundingClientRect();
    
    const dx = e.clientX - startPos.current.x;
    const dy = e.clientY - startPos.current.y;
    
    // Convert px to percentage
    const nextX = Math.max(0, Math.min(100, startOffsets.current.x + (dx / width) * 100));
    const nextY = Math.max(0, Math.min(100, startOffsets.current.y + (dy / height) * 100));
    
    updateMediaOverlay(chunkId, overlay.id, { positionX: nextX, positionY: nextY });
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (!isDragging.current) return;
    isDragging.current = false;
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  };

  const style: React.CSSProperties = {
    position: "absolute",
    left: `${overlay.positionX}%`,
    top: `${overlay.positionY}%`,
    width: `${overlay.width}%`,
    height: "auto",
    transform: "translate(-50%, -50%)",
    cursor: "grab",
    zIndex: 20,
    boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
    pointerEvents: "auto",
    touchAction: "none"
  };

  const elProps = {
    src: overlay.fileUrl,
    style,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    className: "object-cover rounded-md"
  };

  if (overlay.type === "video") {
    return <video {...elProps} autoPlay loop muted playsInline />;
  }
  return <img {...elProps} alt="" />;
}
function getActiveBRollId(
  chunks: any[],
  bRollItems: Record<string, any>,
  time: number,
) {
  const activeChunk = chunks.find(
    (c) => time >= c.startTime && time < c.endTime,
  );
  if (activeChunk && activeChunk.bRollId) {
    const bRoll = bRollItems[activeChunk.bRollId];
    if (bRoll && bRoll.duration > 0 && time - activeChunk.startTime > bRoll.duration) {
      return null;
    }
    return activeChunk.bRollId;
  }
  return null;
}

export function PreviewPanel() {
  const { state, setARoll, setChunks, setCurrentTime, setIsPlaying, updateBRoll, updateMediaOverlay } = useEditor();
  const aRollRef = useRef<HTMLVideoElement>(null);
  const bRollRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  const [localTime, setLocalTime] = useState(0);
  const [activeBRollId, setActiveBRollId] = useState<string | null>(null);
  const [activeChunkId, setActiveChunkId] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<
    "video" | "square" | "portrait"
  >("video");

  // Sync context time changes (like jumping) to video
  useEffect(() => {
    if (
      aRollRef.current &&
      Math.abs(aRollRef.current.currentTime - state.currentTime) > 0.5
    ) {
      aRollRef.current.currentTime = state.currentTime;
    }
  }, [state.currentTime]);

  // Sync aspect ratio when aRoll changes
  useEffect(() => {
    if (state.aRoll.videoWidth && state.aRoll.videoHeight) {
      const ratio = state.aRoll.videoWidth / state.aRoll.videoHeight;
      if (ratio > 1.2) setAspectRatio("video");
      else if (ratio < 0.8) setAspectRatio("portrait");
      else setAspectRatio("square");
    }
  }, [state.aRoll.fileUrl, state.aRoll.videoWidth, state.aRoll.videoHeight]);

  // Smooth playback tracking via requestAnimationFrame
  const reqRef = useRef<number>();

  const trackPlayback = () => {
    if (aRollRef.current && !aRollRef.current.paused) {
      handleTimeUpdate();
    }
    reqRef.current = requestAnimationFrame(trackPlayback);
  };

  useEffect(() => {
    if (state.isPlaying) {
      reqRef.current = requestAnimationFrame(trackPlayback);
    } else {
      if (reqRef.current) cancelAnimationFrame(reqRef.current);
    }
    return () => {
      if (reqRef.current) cancelAnimationFrame(reqRef.current);
    };
  }, [state.isPlaying]);

  const handleTimeUpdate = () => {
    if (!aRollRef.current) return;
    const time = aRollRef.current.currentTime;
    setLocalTime(time);

    // Optional: Only update context occasionally to avoid lag
    // setCurrentTime(time);

    const activeChunk = state.chunks.find((c) => time >= c.startTime && time < c.endTime);
    setActiveChunkId(activeChunk ? activeChunk.id : null);
    
    // Find active B-roll
    const currentActiveBRollId = getActiveBRollId(
      state.chunks,
      state.bRollItems,
      time,
    );

    // Play/Pause B-rolls and apply Pan/Zoom engine
    Object.entries(bRollRefs.current).forEach(([id, el]) => {
      const videoEl = el as HTMLVideoElement | null;
      if (!videoEl) return;
      if (id === currentActiveBRollId) {
        if (state.isPlaying && videoEl.paused)
          videoEl.play().catch((e) => console.log(e));
        // Sync B-roll time to relative chunk time to make it play from beginning of chunk
        const chunk = state.chunks.find((c) => c.bRollId === id);
        if (chunk) {
          const relativeTime = time - chunk.startTime;
          // Soft sync to avoid audio/video clipping if it's close enough
          if (Math.abs(videoEl.currentTime - relativeTime) > 0.2) {
            videoEl.currentTime = relativeTime;
          }

          // Apply Pan/Zoom Engine Transformation based on normalized time t
          const duration = chunk.endTime - chunk.startTime;
          if (duration > 0) {
            const t = Math.max(0, Math.min(1, relativeTime / duration));
            const bRollItem = state.bRollItems[id];
            if (bRollItem) {
              const anim = bRollItem.entranceAnimation;
              let transformStr = "";
              
              if (anim === "pan_up") {
                // Slides image downward (camera pans up)
                const y = -16.666 + 33.333 * t;
                transformStr = `scale(1.5) translateY(${y}%)`;
              } else if (anim === "pan_down") {
                // Slides image upward (camera pans down)
                const y = 16.666 - 33.333 * t;
                transformStr = `scale(1.5) translateY(${y}%)`;
              } else if (anim === "pan_right") {
                // Slides image leftward (camera pans right)
                const x = 16.666 - 33.333 * t;
                transformStr = `scale(1.5) translateX(${x}%)`;
              } else if (anim === "pan_left") {
                // Slides image rightward (camera pans left)
                const x = -16.666 + 33.333 * t;
                transformStr = `scale(1.5) translateX(${x}%)`;
              }
              
              if (transformStr) {
                videoEl.style.transform = transformStr;
                videoEl.style.transformOrigin = "center center";
              } else {
                videoEl.style.transform = "";
              }
            }
          }
        }
      } else {
        if (!videoEl.paused) videoEl.pause();
      }
    });

    setActiveBRollId(currentActiveBRollId);
  };

  const togglePlay = () => {
    if (!aRollRef.current) return;
    if (state.isPlaying) {
      aRollRef.current.pause();
      setIsPlaying(false);
      Object.values(bRollRefs.current).forEach((v) => {
        const videoEl = v as HTMLVideoElement | null;
        videoEl?.pause();
      });
    } else {
      aRollRef.current.play();
      setIsPlaying(true);
      // Let handleTimeUpdate kick in the b-roll playback
    }
  };

  const bRoll = activeBRollId ? state.bRollItems[activeBRollId] : null;

  // Calculate layout styles based on specs
  let aRollStyle: React.CSSProperties = {
    position: "absolute",
    width: "100%",
    height: "100%",
    objectFit: "cover",
  };
  let bRollWrapperStyle: React.CSSProperties = { display: "none" };

  if (bRoll) {
    if (bRoll.layout === "50/50") {
      const bRollHeight = bRoll.screenPercentage;
      const aRollHeight = 100 - bRoll.screenPercentage;

      aRollStyle = {
        position: "absolute",
        bottom: 0,
        height: `${aRollHeight}%`,
        width: "100%",
        objectFit: "cover",
      };

      bRollWrapperStyle = {
        position: "absolute",
        top: 0,
        left: 0,
        height: `${bRollHeight}%`,
        width: "100%",
        display: "block",
        zIndex: 10,
        // Add a gap only if it's an actual split (not 100% or 0%)
        borderBottom: bRollHeight > 0 && bRollHeight < 100 ? "4px solid rgba(255, 255, 255, 0.15)" : "none",
      };
    } else if (bRoll.layout === "100") {
      // Freeform overlay
      // Here screenPercentage acts as a scalar (e.g. 25 = 25% width/height of the container area)
      // We'll calculate it as a percentage of the container size and position X/Y from top-left.
      // E.g. screenPercentage 50 means 50% width and 50% height.
      aRollStyle = {
        position: "absolute",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      };

      bRollWrapperStyle = {
        position: "absolute",
        width: `${bRoll.screenPercentage}%`,
        height: `${bRoll.screenPercentage}%`,
        left: `${bRoll.positionX}%`,
        top: `${bRoll.positionY}%`,
        transform: `translate(-${bRoll.positionX}%, -${bRoll.positionY}%) scale(${bRoll.zoom || 1})`,
        display: "block",
        boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
        zIndex: 10,
      };
    }
  }

  // Animation variants
  const getVariants = (anim: string) => {
    switch (anim) {
      case "slide-top":
        return {
          initial: { y: "-100%", opacity: 0 },
          animate: { y: 0, opacity: 1 },
        };
      case "slide-scale":
        return {
          initial: { y: 20, scale: 0.9, opacity: 0 },
          animate: { y: 0, scale: 1, opacity: 1 },
        };
      case "crawl":
        return { initial: { x: "100%" }, animate: { x: 0 } };
      case "fade":
        return { initial: { opacity: 0 }, animate: { opacity: 1 } };
      default:
        return { initial: { opacity: 1 }, animate: { opacity: 1 } };
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#1A1A1A] overflow-hidden">
      <div className="flex-1 p-8 flex items-center justify-center relative overflow-hidden min-h-0">
        {/* Canvas Area container to constrain aspect ratio nicely */}
        <div className="relative w-full h-full flex items-center justify-center p-4 min-h-0">
          <div
            className="relative bg-black rounded shadow-2xl overflow-hidden ring-1 ring-white/10 transition-all duration-300"
            style={{
               aspectRatio: aspectRatio === "video" ? "16/9" : aspectRatio === "square" ? "1/1" : "9/16",
               maxWidth: "100%",
               maxHeight: "100%",
               height: "100%",
            }}
          >
            {!state.aRoll.fileUrl ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-gray-500 text-sm font-medium">
                  A-Roll required to preview
                </span>
              </div>
            ) : (
              <>
                {/* A-Roll */}
                <DraggableVideo
                  videoRef={aRollRef}
                  src={state.aRoll.fileUrl}
                  className="transition-all duration-300"
                  style={aRollStyle}
                  panX={state.aRoll.panX}
                  panY={state.aRoll.panY}
                  onPanChange={(x, y) => setARoll({ panX: x, panY: y })}
                  onTimeUpdate={handleTimeUpdate}
                  onDurationChange={(e) => {
                     const duration = e.currentTarget.duration;
                     if (Number.isFinite(duration) && duration > 0) {
                        // Update aRoll context so the UI reflects the real duration
                        if (Math.abs(duration - state.aRoll.duration) > 0.5) {
                           setARoll({ duration });
                        }

                        // Check if we need to chunk (e.g. if we only have the fallback 30s chunks or none)
                        const needsChunking = state.chunks.length <= 1 || state.chunks.every(c => !c.bRollId);
                        if (needsChunking && Math.abs(duration - state.aRoll.duration) > 1) {
                           // Import uuid dynamically or use window.crypto
                           const chunks = [];
                           const chunkTime = 10;
                           for (let i = 0; i < duration; i += chunkTime) {
                             chunks.push({
                               id: crypto.randomUUID(),
                               startTime: i,
                               endTime: Math.min(i + chunkTime, duration),
                             });
                           }
                           setChunks(chunks);
                        }
                     }
                  }}
                  onEnded={() => setIsPlaying(false)}
                  onClick={togglePlay}
                />

                {/* Media Overlays */}
                {activeChunkId &&
                  state.chunks
                    .find((c) => c.id === activeChunkId)
                    ?.mediaOverlays?.map((overlay) => (
                      <DraggableMediaOverlay
                        key={overlay.id}
                        overlay={overlay}
                        chunkId={activeChunkId}
                        updateMediaOverlay={updateMediaOverlay}
                      />
                    ))}

                {/* B-Roll Overlay */}
                <AnimatePresence>
                  {activeBRollId && bRoll && (
                    <div style={bRollWrapperStyle} className="overflow-hidden bg-black/10 origin-center">
                      <motion.div
                        key={activeBRollId}
                        variants={getVariants(bRoll.entranceAnimation)}
                        initial="initial"
                        animate="animate"
                        exit="initial"
                        className="w-full h-full relative"
                      >
                        <DraggableVideo
                          videoRef={(el) => {
                            bRollRefs.current[activeBRollId] = el;
                          }}
                          src={bRoll.fileUrl}
                          className="w-full h-full object-cover"
                          panX={bRoll.panX}
                          panY={bRoll.panY}
                          onPanChange={(x, y) => updateBRoll(activeBRollId, { panX: x, panY: y })}
                          onDurationChange={(e) => {
                             const d = e.currentTarget.duration;
                             if (d > 0 && Math.abs((bRoll.duration || 0) - d) > 0.5) {
                                updateBRoll(activeBRollId, { duration: d });
                             }
                          }}
                          muted // Spec requirement: Mute B-roll audio
                          playsInline
                        />
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Transport Controls */}
      <div className="h-20 bg-white border-t border-[#E5E5E5] px-6 flex items-center gap-6 z-20">
        <Button
          variant="ghost"
          size="icon"
          onClick={togglePlay}
          className="h-12 w-12 rounded-full border border-gray-200"
        >
          {state.isPlaying ? (
            <Pause className="fill-current" />
          ) : (
            <Play className="fill-current ml-1" />
          )}
        </Button>

        <div className="flex-1 flex items-center gap-4">
          <span className="font-mono text-xs text-gray-500 w-12">
            {localTime.toFixed(1)}s
          </span>
          <Slider
            value={[localTime]}
            min={0}
            max={state.aRoll.duration || 1}
            step={0.1}
            onValueChange={(val: any) => {
              if (aRollRef.current) aRollRef.current.currentTime = Array.isArray(val) ? val[0] : val;
            }}
            className="flex-1 cursor-pointer"
          />
          <span className="font-mono text-xs text-gray-500 w-12">
            {(state.aRoll.duration || 0).toFixed(1)}s
          </span>
        </div>

        <div className="w-px h-8 bg-gray-200 mx-2" />

        <div className="flex rounded-md border border-gray-200 overflow-hidden bg-gray-50 mr-2">
          <button
            onClick={() => setAspectRatio("video")}
            className={`px-3 py-1.5 text-xs font-medium transition-colors ${aspectRatio === "video" ? "bg-black text-white" : "text-gray-500 hover:text-gray-900"}`}
          >
            16:9
          </button>
          <button
            onClick={() => setAspectRatio("square")}
            className={`px-3 py-1.5 text-xs font-medium border-l border-gray-200 transition-colors ${aspectRatio === "square" ? "bg-black text-white" : "text-gray-500 hover:text-gray-900"}`}
          >
            1:1
          </button>
          <button
            onClick={() => setAspectRatio("portrait")}
            className={`px-3 py-1.5 text-xs font-medium border-l border-gray-200 transition-colors ${aspectRatio === "portrait" ? "bg-black text-white" : "text-gray-500 hover:text-gray-900"}`}
          >
            9:16
          </button>
        </div>

        <ExportDialog />
      </div>
    </div>
  );
}
