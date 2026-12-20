import React, { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react';

const PlaybackContext = createContext(null);

/**
 * How far (seconds) a player may drift from the global playback time before it
 * is seeked back. Seeking on every clock tick restarts the media, so it never plays.
 */
export const SYNC_TOLERANCE_S = 0.5;

/** true if a player at actualSeconds has to seek to targetSeconds */
export const needsSeek = (actualSeconds, targetSeconds) =>
  typeof actualSeconds !== 'number' || Number.isNaN(actualSeconds) ||
  Math.abs(actualSeconds - targetSeconds) > SYNC_TOLERANCE_S;

export const usePlayback = () => {
  const context = useContext(PlaybackContext);
  if (!context) {
    throw new Error('usePlayback must be used within a Playback');
  }
  return context;
};

export const Playback = ({ children }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [globalStartTime, setGlobalStartTime] = useState(null);
  const [globalEndTime, setGlobalEndTime] = useState(null);
  const componentRangesRef = useRef({});
  const playbackStartTimeRef = useRef(null);
  const animationFrameRef = useRef(null);

  const play = useCallback(() => {
    if (!isPlaying) {
      setIsPlaying(true);
      playbackStartTimeRef.current = Date.now() - currentTime;
      
      const updateTime = () => {
        if (playbackStartTimeRef.current) {
          const elapsed = Date.now() - playbackStartTimeRef.current;
          setCurrentTime(elapsed);
          animationFrameRef.current = requestAnimationFrame(updateTime);
        }
      };
      
      animationFrameRef.current = requestAnimationFrame(updateTime);
    }
  }, [isPlaying, currentTime]);

  const pause = useCallback(() => {
    console.log("Pausing playback");
    setIsPlaying(false);
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    playbackStartTimeRef.current = null;
  }, []);

  const reset = useCallback(() => {
    pause();
    setCurrentTime(0);
  }, [pause]);

  const registerComponent = useCallback((componentId, startTimeMs, endTimeMs) => {
    componentRangesRef.current[componentId] = { startTimeMs, endTimeMs };
    
    // Recalculate global start and end times
    const ranges = Object.values(componentRangesRef.current);
    if (ranges.length > 0) {
      const minStart = Math.min(...ranges.map(r => r.startTimeMs));
      const maxEnd = Math.max(...ranges.map(r => r.endTimeMs));
      setGlobalStartTime(minStart);
      setGlobalEndTime(maxEnd);
    }
  }, []);

  const unregisterComponent = useCallback((componentId) => {
    delete componentRangesRef.current[componentId];
    
    // Recalculate global start and end times
    const ranges = Object.values(componentRangesRef.current);
    if (ranges.length > 0) {
      const minStart = Math.min(...ranges.map(r => r.startTimeMs));
      const maxEnd = Math.max(...ranges.map(r => r.endTimeMs));
      setGlobalStartTime(minStart);
      setGlobalEndTime(maxEnd);
    } else {
      setGlobalStartTime(null);
      setGlobalEndTime(null);
    }
  }, []);

  const getAbsoluteTime = useCallback(() => {
    if (globalStartTime === null) return 0;
    return globalStartTime + currentTime;
  }, [globalStartTime, currentTime]);

  const seek = useCallback((time) => {
    console.log("Seek to:", time);
    const wasPlaying = isPlaying;
    // stop only the clock's timer: pause() would also set isPlaying to false,
    // and nothing set it back, so every seek while playing paused the media
    if (wasPlaying && animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    setCurrentTime(time);
    if (wasPlaying) {
      playbackStartTimeRef.current = Date.now() - time;
      const updateTime = () => {
        if (playbackStartTimeRef.current) {
          const elapsed = Date.now() - playbackStartTimeRef.current;
          setCurrentTime(elapsed);
          animationFrameRef.current = requestAnimationFrame(updateTime);
        }
      };
      animationFrameRef.current = requestAnimationFrame(updateTime);
    }
  }, [isPlaying]);

  // Auto-stop when reaching the end
  useEffect(() => {
    if (isPlaying && globalEndTime !== null && globalStartTime !== null) {
      const absoluteTime = globalStartTime + currentTime;
      if (absoluteTime >= globalEndTime) {
        pause();
      }
    }
  }, [currentTime, globalEndTime, globalStartTime, isPlaying, pause]);

  const value = {
    isPlaying,
    currentTime,
    globalStartTime,
    globalEndTime,
    play,
    pause,
    reset,
    seek,
    registerComponent,
    unregisterComponent,
    getAbsoluteTime
  };

  return (
    <PlaybackContext.Provider value={value}>
      {children}
    </PlaybackContext.Provider>
  );
};
