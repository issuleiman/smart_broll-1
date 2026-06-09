import React, { useRef, useState } from "react";
import { Chunk } from "../types";
import { useEditor } from "../EditorContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Plus, Video, Trash2, Edit2, Play, MousePointer2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const ChunkCard: React.FC<{ chunk: Chunk }> = ({ chunk }) => {
  const { state, addBRoll, updateBRoll, removeBRollFromChunk, setCurrentTime, addMediaOverlay, updateMediaOverlay, removeMediaOverlay } =
    useEditor();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaOverlayInputRef = useRef<HTMLInputElement>(null);

  const bRoll = chunk.bRollId ? state.bRollItems[chunk.bRollId] : null;

  const handleBRollUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    addBRoll(chunk.id, {
      fileUrl: url,
      fileName: file.name,
      layerIndex: 1,
      layout: "50/50",
      screenPercentage: 50,
      positionX: 50,
      positionY: 50,
      entranceAnimation: "none",
      zoom: 1,
      volume: 0,
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleMediaOverlayUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    const type = file.type.startsWith("video/") ? "video" : "image";
    addMediaOverlay(chunk.id, {
      fileUrl: url,
      fileName: file.name,
      type,
      positionX: 50,
      positionY: 50,
      width: 50,
      height: 50,
    });
    if (mediaOverlayInputRef.current) mediaOverlayInputRef.current.value = "";
  };

  const jumpToTime = () => {
    setCurrentTime(chunk.startTime);
  };

  return (
    <Card
      className={`p-3 relative group transition-colors overflow-visible ${bRoll ? "bg-white border-blue-200 shadow-sm" : "bg-transparent border-dashed"} `}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <button
            onClick={jumpToTime}
            className="text-xs font-mono bg-gray-100 px-2 py-0.5 rounded text-gray-600 hover:bg-gray-200 transition-colors"
          >
            {chunk.startTime.toFixed(1)}s - {chunk.endTime.toFixed(1)}s
          </button>
        </div>
      </div>

      <div className="text-sm font-medium text-gray-400 pl-1 mb-2 select-none">
        [A-roll segment]
      </div>

      {bRoll && (
        <div className="bg-blue-50/50 rounded-md border border-blue-100 p-2 text-sm flex justify-between items-center z-10 mb-2">
          <div className="flex items-center gap-2 overflow-hidden pr-2">
            <Video className="w-4 h-4 text-blue-500 shrink-0" />
            <span className="truncate text-blue-900 font-medium">
              {bRoll.fileName}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <Popover>
              <PopoverTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-gray-500 hover:text-gray-900 hover:bg-gray-100"
                  >
                <Edit2 className="w-3.5 h-3.5" />
                  </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64" side="right" align="start">
                <div className="space-y-4">
                  <h4 className="font-medium text-sm border-b pb-2">
                    B-Roll Options
                  </h4>

                  <div className="space-y-2">
                    <Label className="text-xs text-gray-500">Layout</Label>
                    <Select
                      value={bRoll.layout}
                      onValueChange={(val: any) =>
                        updateBRoll(bRoll.id, { layout: val })
                      }
                    >
                      <SelectTrigger className="h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="50/50">50/50 Split</SelectItem>
                        <SelectItem value="100">100% Overlay</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <Label className="text-xs text-gray-500">
                        Screen Area ({bRoll.screenPercentage}%)
                      </Label>
                    </div>
                    <Slider
                      value={[bRoll.screenPercentage]}
                      min={20}
                      max={100}
                      step={5}
                      onValueChange={(val: any) =>
                        updateBRoll(bRoll.id, {
                          screenPercentage: Array.isArray(val) ? val[0] : val,
                        })
                      }
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs text-gray-500">
                        Pos X ({bRoll.positionX}%)
                      </Label>
                      <Slider
                        value={[bRoll.positionX]}
                        min={0}
                        max={100}
                        onValueChange={(val: any) =>
                          updateBRoll(bRoll.id, {
                            positionX: Array.isArray(val) ? val[0] : val,
                          })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs text-gray-500">
                        Pos Y ({bRoll.positionY}%)
                      </Label>
                      <Slider
                        value={[bRoll.positionY]}
                        min={0}
                        max={100}
                        onValueChange={(val: any) =>
                          updateBRoll(bRoll.id, {
                            positionY: Array.isArray(val) ? val[0] : val,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs text-gray-500">
                      Entrance Animation
                    </Label>
                    <Select
                      value={bRoll.entranceAnimation}
                      onValueChange={(val: any) =>
                        updateBRoll(bRoll.id, { entranceAnimation: val })
                      }
                    >
                      <SelectTrigger className="h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        <SelectItem value="slide-top">
                          Slide From Top
                        </SelectItem>
                        <SelectItem value="slide-scale">
                          Slide + Scale
                        </SelectItem>
                        <SelectItem value="crawl">Crawl In</SelectItem>
                        <SelectItem value="fade">Fade In</SelectItem>
                        <SelectItem value="pan_up">Pan Up</SelectItem>
                        <SelectItem value="pan_down">Pan Down</SelectItem>
                        <SelectItem value="pan_left">Pan Left</SelectItem>
                        <SelectItem value="pan_right">Pan Right</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-red-400 hover:text-red-600 hover:bg-red-50"
              onClick={() => removeBRollFromChunk(chunk.id)}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      )}

      {chunk.mediaOverlays?.map((overlay) => (
        <div key={overlay.id} className="bg-purple-50/50 rounded-md border border-purple-100 p-2 text-sm flex justify-between items-center z-10 mb-2">
          <div className="flex items-center gap-2 overflow-hidden pr-2">
            <Video className="w-4 h-4 text-purple-500 shrink-0" />
            <span className="truncate text-purple-900 font-medium">
              {overlay.fileName}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-gray-500 hover:text-gray-900 hover:bg-gray-100"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64" side="right" align="start">
                <div className="space-y-4">
                  <h4 className="font-medium text-sm border-b pb-2">
                    Overlay Options
                  </h4>
                  <div className="space-y-2">
                    <Label className="text-xs text-gray-500">Size ({overlay.width}%)</Label>
                    <Slider
                      value={[overlay.width]}
                      min={10}
                      max={100}
                      step={1}
                      onValueChange={(val: any) =>
                        updateMediaOverlay(chunk.id, overlay.id, {
                          width: Array.isArray(val) ? val[0] : val,
                          height: Array.isArray(val) ? val[0] : val, // simple square/proportional for now
                        })
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs text-gray-500">Pos X ({overlay.positionX}%)</Label>
                      <Slider
                        value={[overlay.positionX]}
                        min={0}
                        max={100}
                        onValueChange={(val: any) =>
                          updateMediaOverlay(chunk.id, overlay.id, {
                            positionX: Array.isArray(val) ? val[0] : val,
                          })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs text-gray-500">Pos Y ({overlay.positionY}%)</Label>
                      <Slider
                        value={[overlay.positionY]}
                        min={0}
                        max={100}
                        onValueChange={(val: any) =>
                          updateMediaOverlay(chunk.id, overlay.id, {
                            positionY: Array.isArray(val) ? val[0] : val,
                          })
                        }
                      />
                    </div>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-red-400 hover:text-red-600 hover:bg-red-50"
              onClick={() => removeMediaOverlay(chunk.id, overlay.id)}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      ))}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="w-full text-gray-400 hover:text-gray-900 border-dashed hover:border-solid hover:bg-gray-50 mt-2"
              >
            <Plus className="w-4 h-4 mr-2" /> Add Media
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="text-xs text-gray-500">
                Media
              </DropdownMenuLabel>
              {!bRoll && (
                <DropdownMenuItem
                  onClick={() => fileInputRef.current?.click()}
                  className="cursor-pointer"
                >
                  <Video className="w-4 h-4 mr-2" /> B-Roll
                </DropdownMenuItem>
              )}
            </DropdownMenuGroup>

            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel className="text-xs text-gray-500">
                Effects & Widgets
              </DropdownMenuLabel>
              <DropdownMenuItem onClick={() => mediaOverlayInputRef.current?.click()} className="cursor-pointer">
                Media Overlay (Image/Video)
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>

      <input
        type="file"
        accept="video/mp4,video/quicktime,video/webm"
        className="hidden"
        ref={fileInputRef}
        onChange={handleBRollUpload}
      />
      <input
        type="file"
        accept="image/*,video/mp4,video/quicktime,video/webm"
        className="hidden"
        ref={mediaOverlayInputRef}
        onChange={handleMediaOverlayUpload}
      />
    </Card>
  );
};
