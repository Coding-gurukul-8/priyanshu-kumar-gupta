"use client";

import { useCallback, useEffect } from "react";
import { playCue, setSoundMuted, SoundType } from "./soundEngine";

export type { SoundType } from "./soundEngine";

/** Thin hook over the shared sound engine. `muted` is mirrored into the engine,
 *  so scheduled sounds always respect the latest mute state. */
export function useSound(muted: boolean) {
  useEffect(() => {
    setSoundMuted(muted);
  }, [muted]);

  return useCallback((type: SoundType) => playCue(type), []);
}
