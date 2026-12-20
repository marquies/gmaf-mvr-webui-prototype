import React from 'react';
import { render, screen } from '@testing-library/react';
import Multimedia, { getFileType } from './multimedia';

jest.mock('react-player', () => (props) => <div data-testid="player" data-url={props.url} />);
jest.mock('../../../../../../config/config', () => ({ baseUrl: 'http://api' }));

const asset = (fileName) => ({ id: 'abc', generalMetadata: { fileName } });

test('classifies files by extension, case-insensitively', () => {
  expect(getFileType('wind2.MP3')).toBe('audio');
  expect(getFileType('clip.mov')).toBe('video');
  expect(getFileType('photo.jpeg')).toBe('image');
  expect(getFileType('bundle.cmmco')).toBe('cmmco');
  expect(getFileType('notes.xyz')).toBe('unknown');
  expect(getFileType('README')).toBe('unknown');
  expect(getFileType(undefined)).toBe('unknown');
});

test('shows an audio placeholder instead of "Unsupported file type" for mp3', () => {
  render(<Multimedia mmco={asset('wind2.mp3')} />);
  expect(screen.getByText('MP3')).toBeInTheDocument();
  expect(screen.getByText('Audio')).toBeInTheDocument();
  expect(screen.queryByText(/Unsupported/)).not.toBeInTheDocument();
  expect(screen.queryByRole('link')).not.toBeInTheDocument();
});

test('labels CMMCO containers', () => {
  render(<Multimedia mmco={asset('session.cmmco')} />);
  expect(screen.getByText('CMMCO container')).toBeInTheDocument();
});

test('offers a download from the GMAF download endpoint for unknown files', () => {
  render(<Multimedia mmco={asset('data.bin')} />);
  expect(screen.getByText('BIN')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Download/ })).toHaveAttribute('href', 'http://api/gmaf/download/s/abc');
});

test('plays video from the download endpoint and previews images', () => {
  const { unmount } = render(<Multimedia mmco={asset('clip.mp4')} />);
  expect(screen.getByTestId('player')).toHaveAttribute('data-url', 'http://api/gmaf/download/s/abc');
  unmount();
  render(<Multimedia mmco={asset('photo.jpg')} />);
  expect(screen.getByRole('img')).toHaveAttribute('src', 'http://api/gmaf/preview/s/abc');
});
