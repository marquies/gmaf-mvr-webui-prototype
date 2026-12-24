import React from 'react';
import { render, screen } from '@testing-library/react';
import NodeTable from './nodetable';
import { Playback } from './playback/PlaybackContext';

test('renders nodes whose timerange is null (as sent by the GMAF service)', () => {
  const data = { nodes: [
    { name: 'root', timerange: null, childNodes: [{ name: 'value', timerange: null }] },
  ] };
  render(<Playback><NodeTable data={data} seekTo={jest.fn()} /></Playback>);
  expect(screen.getByText('root')).toBeInTheDocument();
  expect(screen.getByText('-value')).toBeInTheDocument();
});

const relative = (begin, end) => ({ begin, end, relativeTime: true, universalTime: true });

test('shows offsets from the start of the medium and seeks by them', () => {
  const seekTo = jest.fn();
  const data = { nodes: [
    { name: 'shot0', timerange: relative(0, 14451), childNodes: [] },
    { name: 'avatar', timerange: relative(4000, 9500), childNodes: [{ name: 'person', timerange: null }] },
  ] };
  render(<NodeTable data={data} seekTo={seekTo} />);
  expect(screen.getByText('0:04')).toBeInTheDocument();
  expect(screen.getByText('0:09')).toBeInTheDocument();
  expect(screen.getByText('0:14')).toBeInTheDocument();
  screen.getAllByRole('button', { name: 'Seek to start' })[1].click();
  expect(seekTo).toHaveBeenCalledWith(4000);
  // a child node without a time range has nothing to seek to
  expect(screen.getAllByRole('button', { name: 'Seek to start' })).toHaveLength(2);
});

test('seeks absolute time ranges relative to the shot0 begin', () => {
  const seekTo = jest.fn();
  const t0 = new Date(2024, 4, 2, 20, 15, 38).getTime();
  const data = { nodes: [
    { name: 'shot0', timerange: { begin: t0, end: t0 + 14000, relativeTime: false }, childNodes: [] },
    { name: 'avatar', timerange: { begin: t0 + 4000, end: t0 + 9000, relativeTime: false }, childNodes: [] },
  ] };
  render(<NodeTable data={data} seekTo={seekTo} />);
  expect(screen.getByText('20:15:42')).toBeInTheDocument();
  screen.getAllByRole('button', { name: 'Seek to start' })[1].click();
  expect(seekTo).toHaveBeenCalledWith(4000);
});
