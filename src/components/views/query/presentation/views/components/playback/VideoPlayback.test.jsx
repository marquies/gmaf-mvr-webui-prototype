import React from 'react';
import { act, render } from '@testing-library/react';
import VideoPlayback from './VideoPlayback';
import { Playback, needsSeek } from './PlaybackContext';

// The player reports whatever mockMediaTime() returns and records seeks.
const mockSeekTo = jest.fn();
let mockMediaTime = () => 0;
let mockPlayerProps = {};
jest.mock('react-player', () => {
  const React = require('react');
  return React.forwardRef((props, ref) => {
    React.useImperativeHandle(ref, () => ({
      seekTo: (...args) => mockSeekTo(...args),
      getCurrentTime: () => mockMediaTime(),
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
});
afterEach(() => { jest.clearAllTimers(); jest.useRealTimers(); });

function startPlaying() {
  render(<Playback><VideoPlayback data={data} mmfgid="abc" /></Playback>);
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

test('needsSeek tolerates small drift and seeks when the position is unknown', () => {
  expect(needsSeek(1.2, 1.0)).toBe(false);
  expect(needsSeek(0.0, 1.0)).toBe(true);
  expect(needsSeek(undefined, 1.0)).toBe(true);
  expect(needsSeek(NaN, 0)).toBe(true);
});
