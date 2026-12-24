import React from 'react';
import { render, screen, act } from '@testing-library/react';
import App from './App';

jest.mock('./components/views/queryview', () => ({ __esModule: true, default: jest.fn() }));
const QueryView = require('./components/views/queryview').default;

beforeEach(() => {
  QueryView.mockImplementation(({ presentationView }) => <h1>Query: {presentationView}</h1>);
});

test('shows the app title in a top bar', () => {
  render(<App />);
  expect(screen.getByRole('banner')).toHaveTextContent('GMAF MMIR System');
  expect(screen.getByRole('heading', { level: 1, name: 'GMAF MMIR System' })).toBeInTheDocument();
});

test('opens the query view with the default browse presentation', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: 'Query: Browse View' })).toBeInTheDocument();
  expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
});

test('shows processing progress and removes it on completion', () => {
  render(<App />);
  const { updateStatus } = QueryView.mock.calls[QueryView.mock.calls.length - 1][0];
  act(() => updateStatus(2, 4));
  expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2');
  expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuemax', '4');
  expect(screen.getByRole('progressbar')).toHaveStyle({ width: '50%' });
  act(() => updateStatus(4, 4));
  expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
});
