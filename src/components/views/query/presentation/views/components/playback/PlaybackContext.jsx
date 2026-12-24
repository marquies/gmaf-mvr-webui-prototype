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

/**
 * Returns seekToMedia(offsetMs): moves the clock to offsetMs after the start of
 * the medium of mmfgid, i.e. its registered video or audio range (for a CMMCO
 * the video's time of day, for a plain video 0). Returns false while that
 * medium has not registered yet.
 */
export const useMediaSeek = (mmfgid) => {
  const { seek, globalStartTime, componentRanges } = usePlayback();
  return useCallback((offsetMs) => {
    const media = componentRanges[`video-${mmfgid}`] || componentRanges[`audio-${mmfgid}`];
    if (!media || globalStartTime === null) return false;
    seek(media.startTimeMs + offsetMs - globalStartTime);
    return true;
  }, [mmfgid, seek, globalStartTime, componentRanges]);
};

export const Playback = ({ children }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [globalStartTime, setGlobalStartTime] = useState(null);
  const [globalEndTime, setGlobalEndTime] = useState(null);
  const componentRangesRef = useRef({});
  // mirrors componentRangesRef, so components can wait for a range to appear
  const [componentRanges, setComponentRanges] = useState({});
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
    setComponentRanges({ ...componentRangesRef.current });
    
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
    setComponentRanges({ ...componentRangesRef.current });
    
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

  const seek = useCallback((requested) => {
    // stay on the timeline: a time outside it showed as e.g. "-16:-25"
    const duration = globalStartTime !== null && globalEndTime !== null ? globalEndTime - globalStartTime : null;
    const time = Math.max(0, duration === null ? requested : Math.min(requested, duration));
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
  }, [isPlaying, globalStartTime, globalEndTime]);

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
    componentRanges,
    getAbsoluteTime
  };

  return (
    <PlaybackContext.Provider value={value}>
      {children}
    </PlaybackContext.Provider>
  );
};
