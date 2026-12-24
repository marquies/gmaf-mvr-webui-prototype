import React from 'react';
import { act, render } from '@testing-library/react';
import VideoPlayback from './VideoPlayback';
import { Playback, needsSeek, useMediaSeek } from './PlaybackContext';

// The player reports whatever mockMediaTime() returns and records seeks.
const mockSeekTo = jest.fn();
let mockMediaTime = () => 0;
let mockPlayerProps = {};
let mockSeeking = false;
jest.mock('react-player', () => {
  const React = require('react');
  return React.forwardRef((props, ref) => {
    React.useImperativeHandle(ref, () => ({
      seekTo: (...args) => mockSeekTo(...args),
      getCurrentTime: () => mockMediaTime(),
      getInternalPlayer: () => ({ seeking: mockSeeking }),
    }));
    mockPlayerProps = props;
    return <div data-testid="player" />;
  });
});
jest.mock('../../../../../../../config/config', () => ({ baseUrl: 'http://api' }));

// an MMFG with a timed shot0, like the sample video in the collection
const data = { nodes: [{ name: 'shot0', timerange: { begin: 0, end: 4333 } }] };

beforeEach(() => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date('2025-01-01T00:00:00Z'));
  jest.spyOn(console, 'log').mockImplementation(() => {});
  mockSeekTo.mockReset();
  mockSeeking = false;
});
afterEach(() => { jest.clearAllTimers(); jest.useRealTimers(); });

function startPlaying() {
  render(<Playback><VideoPlayback data={data} mmfgid="abc" /></Playback>);
  act(() => mockPlayerProps.onReady());
  const start = Date.now();
  act(() => mockPlayerProps.onPlay());
  return start;
}

test('does not seek a video that keeps up with the playback clock', () => {
  const start = startPlaying();
  mockMediaTime = () => (Date.now() - start) / 1000;
  act(() => jest.advanceTimersByTime(2000));
  expect(mockSeekTo).not.toHaveBeenCalled();
});

test('seeks a video that has drifted from the playback clock', () => {
  startPlaying();
  mockMediaTime = () => 0; // stuck at the start
  act(() => jest.advanceTimersByTime(1000));
  expect(mockSeekTo).toHaveBeenCalled();
  const [seconds, unit] = mockSeekTo.mock.calls[mockSeekTo.mock.calls.length - 1];
  expect(unit).toBe('seconds');
  expect(seconds).toBeGreaterThan(0.5);
});

test('leaves a seek by the user alone and keeps playing from there', () => {
  const start = startPlaying();
  mockMediaTime = () => (Date.now() - start) / 1000;
  act(() => jest.advanceTimersByTime(500));
  // the user drags the progress bar to 3 s; the media is seeking for a moment
  mockSeeking = true;
  mockMediaTime = () => 3;
  act(() => jest.advanceTimersByTime(200));
  expect(mockSeekTo).not.toHaveBeenCalled();
  // the seek has finished: the player reports it, the shared clock follows
  mockSeeking = false;
  const resumed = Date.now();
  mockMediaTime = () => 3 + (Date.now() - resumed) / 1000;
  act(() => mockPlayerProps.onSeek(3));
  act(() => jest.advanceTimersByTime(1000));
  expect(mockSeekTo).not.toHaveBeenCalled();
  expect(mockPlayerProps.playing).toBe(true);
});

test('needsSeek tolerates small drift and seeks when the position is unknown', () => {
  expect(needsSeek(1.2, 1.0)).toBe(false);
  expect(needsSeek(0.0, 1.0)).toBe(true);
  expect(needsSeek(undefined, 1.0)).toBe(true);
  expect(needsSeek(NaN, 0)).toBe(true);
});

test('applies a seek made before the player was ready once it is', () => {
  let seekToMedia;
  const Seeker = () => { seekToMedia = useMediaSeek('abc'); return null; };
  render(<Playback><Seeker /><VideoPlayback data={data} mmfgid="abc" /></Playback>);
  act(() => { seekToMedia(1000); });
  expect(mockSeekTo).not.toHaveBeenCalled();
  act(() => mockPlayerProps.onReady());
  expect(mockSeekTo).toHaveBeenCalledWith(1, 'seconds');
});
