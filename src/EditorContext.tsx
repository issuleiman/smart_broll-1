import React, { createContext, useContext, useState, ReactNode } from "react";
import { ARollItem, BRollItem, Chunk, MediaOverlay } from "./types";
import { v4 as uuidv4 } from "uuid";

type EditorState = {
  aRoll: ARollItem;
  bRollItems: Record<string, BRollItem>;
  chunks: Chunk[];
  currentTime: number;
  isPlaying: boolean;
};

type EditorContextType = {
  state: EditorState;
  setARoll: (aRoll: Partial<ARollItem>) => void;
  setChunks: (chunks: Chunk[]) => void;
  updateChunk: (id: string, updates: Partial<Chunk>) => void;
  addBRoll: (chunkId: string, item: Omit<BRollItem, "id">) => void;
  updateBRoll: (id: string, updates: Partial<BRollItem>) => void;
  removeBRollFromChunk: (chunkId: string) => void;
  setCurrentTime: (time: number) => void;
  setIsPlaying: (playing: boolean) => void;
  addMediaOverlay: (chunkId: string, item: Omit<MediaOverlay, "id">) => void;
  updateMediaOverlay: (chunkId: string, overlayId: string, updates: Partial<MediaOverlay>) => void;
  removeMediaOverlay: (chunkId: string, overlayId: string) => void;
};

const EditorContext = createContext<EditorContextType | undefined>(undefined);

export const EditorProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<EditorState>({
    aRoll: { fileUrl: null, fileName: null, duration: 0, zoom: 1 },
    bRollItems: {},
    chunks: [],
    currentTime: 0,
    isPlaying: false,
  });

  const setARoll = (aRoll: Partial<ARollItem>) =>
    setState((prev) => ({ ...prev, aRoll: { ...prev.aRoll, ...aRoll } }));
  const setChunks = (chunks: Chunk[]) =>
    setState((prev) => ({ ...prev, chunks }));
  const updateChunk = (id: string, updates: Partial<Chunk>) =>
    setState((prev) => ({
      ...prev,
      chunks: prev.chunks.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    }));
  const addBRoll = (chunkId: string, item: Omit<BRollItem, "id">) => {
    const id = uuidv4();
    setState((prev) => {
      const bRollItems = { ...prev.bRollItems, [id]: { ...item, id } };
      const chunks = prev.chunks.map((c) =>
        c.id === chunkId ? { ...c, bRollId: id } : c,
      );
      return { ...prev, bRollItems, chunks };
    });
  };
  const updateBRoll = (id: string, updates: Partial<BRollItem>) =>
    setState((prev) => ({
      ...prev,
      bRollItems: {
        ...prev.bRollItems,
        [id]: { ...prev.bRollItems[id], ...updates },
      },
    }));
  const removeBRollFromChunk = (chunkId: string) =>
    setState((prev) => {
      const chunk = prev.chunks.find((c) => c.id === chunkId);
      if (!chunk || !chunk.bRollId) return prev;
      const bRollIdToRemove = chunk.bRollId;

      // We could keep it in bRollItems if we wanted a library, but let's just delete it for simplicity or unlink it
      const newBRolls = { ...prev.bRollItems };
      delete newBRolls[bRollIdToRemove];

      return {
        ...prev,
        bRollItems: newBRolls,
        chunks: prev.chunks.map((c) =>
          c.id === chunkId ? { ...c, bRollId: undefined } : c,
        ),
      };
    });
  const setCurrentTime = (time: number) =>
    setState((prev) => ({ ...prev, currentTime: time }));
  const setIsPlaying = (isPlaying: boolean) =>
    setState((prev) => ({ ...prev, isPlaying }));

  const addMediaOverlay = (chunkId: string, item: Omit<MediaOverlay, "id">) => {
    const id = uuidv4();
    setState((prev) => {
      const chunks = prev.chunks.map((c) =>
        c.id === chunkId ? { ...c, mediaOverlays: [...(c.mediaOverlays || []), { ...item, id }] } : c,
      );
      return { ...prev, chunks };
    });
  };

  const updateMediaOverlay = (chunkId: string, id: string, updates: Partial<MediaOverlay>) => {
    setState((prev) => {
      const chunks = prev.chunks.map((c) =>
        c.id === chunkId ? {
          ...c,
          mediaOverlays: c.mediaOverlays?.map(m => m.id === id ? { ...m, ...updates } : m)
        } : c,
      );
      return { ...prev, chunks };
    });
  };

  const removeMediaOverlay = (chunkId: string, id: string) => {
    setState((prev) => {
      const chunks = prev.chunks.map((c) =>
        c.id === chunkId ? {
          ...c,
          mediaOverlays: c.mediaOverlays?.filter(m => m.id !== id)
        } : c,
      );
      return { ...prev, chunks };
    });
  };

  return (
    <EditorContext.Provider
      value={{
        state,
        setARoll,
        setChunks,
        updateChunk,
        addBRoll,
        updateBRoll,
        removeBRollFromChunk,
        setCurrentTime,
        setIsPlaying,
        addMediaOverlay,
        updateMediaOverlay,
        removeMediaOverlay,
      }}
    >
      {children}
    </EditorContext.Provider>
  );
};

export const useEditor = () => {
  const context = useContext(EditorContext);
  if (!context) throw new Error("useEditor must be used within EditorProvider");
  return context;
};
