export type MediaOverlay = {
  id: string;
  fileUrl: string;
  fileName: string;
  type: "image" | "video";
  positionX: number; // 0-100
  positionY: number; // 0-100
  width: number; // 0-100, relative to preview size
  height: number;
};

export type Chunk = {
  id: string;
  startTime: number;
  endTime: number;
  bRollId?: string; // ID of the b-roll item attached
  mediaOverlays?: MediaOverlay[];
};

export type BRollLayout = "50/50" | "100";
export type EntranceAnimation =
  | "none"
  | "slide-top"
  | "slide-scale"
  | "crawl"
  | "fade"
  | "pan_up"
  | "pan_down"
  | "pan_left"
  | "pan_right";

export type BRollItem = {
  id: string;
  fileUrl: string; // Object URL
  fileName: string;
  layerIndex: number;
  layout: BRollLayout;
  screenPercentage: number; // 25, 50, 75, 100
  positionX: number; // 0-100
  positionY: number; // 0-100
  entranceAnimation: EntranceAnimation;
  zoom: number; // e.g., 1 for 100%, 1.5 for 150%
  volume: number; // strictly 0 for B-roll by default? user says "NEVER use B-roll audio", so maybe keep it forced 0.
  panX?: number; // 0-100
  panY?: number; // 0-100
  duration?: number;
};

export type ARollItem = {
  fileUrl: string | null;
  fileName: string | null;
  duration: number; // total duration
  zoom: number;
  panX?: number;
  panY?: number;
  videoWidth?: number;
  videoHeight?: number;
};
