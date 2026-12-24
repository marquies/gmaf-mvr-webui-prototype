import React, { useEffect, useRef, useState } from 'react';
import ReactPlayer from 'react-player';
import config from '../../../../../../../config/config';
import { usePlayback, needsSeek } from './PlaybackContext';
import { getShotTimeRange } from '../../../../../../../js/time';

/**
 * Component for audio playback
 */
function AudioPlayback({ data, mmfgid, playerRef, handleSeek }) {
  const { registerComponent, unregisterComponent, currentTime, globalStartTime, isPlaying, play, pause, seek } = usePlayback();
  const componentId = useRef(`audio-${mmfgid}`);
  const internalPlayerRef = useRef(null);
  const isSeeking = useRef(false);
  // a seek made before the player was ready is dropped by ReactPlayer, so sync again once it is
  const [ready, setReady] = useState(false);

  // Use provided playerRef or internal ref
  const activePlayerRef = playerRef || internalPlayerRef;

  // Register this component's time range with the playback context
  useEffect(() => {
    const id = componentId.current;
    const [startTime, endTime] = getShotTimeRange(data);
    if (startTime !== null && endTime !== null) {
      registerComponent(id, startTime, endTime);
    }
    return () => {
      unregisterComponent(id);
    };
  }, [data, registerComponent, unregisterComponent]);

  // Sync player with global playback time
  useEffect(() => {
    if (ready && activePlayerRef.current && globalStartTime !== null && !isSeeking.current) {
      const playerTime = currentTime / 1000; // Convert to seconds
      // a seek is already under way (e.g. the user dragged the progress bar): let it finish
      if (activePlayerRef.current.getInternalPlayer?.()?.seeking) return;
      if (!needsSeek(activePlayerRef.current.getCurrentTime?.(), playerTime)) return;
      isSeeking.current = true;
      activePlayerRef.current.seekTo(playerTime, 'seconds');
      setTimeout(() => {
        isSeeking.current = false;
      }, 100);
    }
  }, [currentTime, globalStartTime, activePlayerRef, ready]);

  // The user moved the player's own progress bar: move the shared clock with it,
  // otherwise the sync effect above would seek the player straight back.
  const handlePlayerSeek = (seconds) => {
    if (needsSeek(seconds, currentTime / 1000)) seek(seconds * 1000);
  };

  return (
    <div className="audio-playback">
      <div className="audio-container p-4 bg-light rounded shadow-sm">
        <div className="text-center mb-3">
          <i className="fa fa-music fa-3x text-primary"></i>
          <h5 className="mt-2">{data?.generalMetadata?.fileName || 'Audio File'}</h5>
        </div>
        <ReactPlayer
          ref={activePlayerRef}
          playing={isPlaying}
          onPlay={play}
          onPause={pause}
          onSeek={handlePlayerSeek}
          onReady={() => setReady(true)}
          controls
          height="50px"
          width="100%"
          url={`${config.baseUrl}/gmaf/preview/token1/${mmfgid}`}
          config={{
            file: {
              forceAudio: true
            }
          }}
        />
      </div>
    </div>
  );
}

export default AudioPlayback;
