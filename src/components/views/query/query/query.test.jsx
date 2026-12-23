import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '../../../../test-utils/userEvent';
import Query from './query';

jest.mock('./wsdquery', () => () => <div>Domain query</div>);

function setup(examples = []) {
  const props = { setCmmcoQuery: jest.fn(), similarity: jest.fn(), setFilter: jest.fn(), queryExamples: examples, onRemoveExample: jest.fn() };
  render(<Query {...props} />);
  return props;
}
const keywordInput = () => screen.getByLabelText('Keywords');

test('submits entered keyword tags in a structured query promise', async () => {
  const props = setup();
  userEvent.type(keywordInput(), 'sea{enter}');
  userEvent.type(keywordInput(), 'sun{enter}');
  userEvent.click(screen.getByRole('button', { name: 'Query' }));
  await waitFor(() => expect(props.setCmmcoQuery).toHaveBeenCalledTimes(1));
  await expect(props.setCmmcoQuery.mock.calls[0][0]).resolves.toEqual({ srd: {}, pd: {}, md: { keywords: 'sea, sun' }, mmco: { images: [], audios: [] }, wsd: {} });
});

test('uses similarity rather than standard query when an example is selected', async () => {
  const props = setup([{ id: 'example-1', generalMetadata: { fileName: 'sea.png' } }]);
  expect(screen.getByText('sea.png')).toBeInTheDocument();
  userEvent.click(screen.getByRole('button', { name: 'Query' }));
  await waitFor(() => expect(props.similarity).toHaveBeenCalledWith('example-1'));
  expect(props.setCmmcoQuery).not.toHaveBeenCalled();
});

test('blocks mixed keyword/example mode with a visible warning', async () => {
  const props = setup([{ id: 'example-1' }]);
  userEvent.type(keywordInput(), 'sea{enter}');
  userEvent.click(screen.getByRole('button', { name: 'Query' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Please use either keywords OR query examples, not both');
  expect(props.similarity).not.toHaveBeenCalled();
  expect(props.setCmmcoQuery).not.toHaveBeenCalled();
});

const submittedKeywords = async (props) => {
  await waitFor(() => expect(props.setCmmcoQuery).toHaveBeenCalledTimes(1));
  return (await props.setCmmcoQuery.mock.calls[0][0]).md.keywords;
};

test('searches text still in the keyword field without pressing Enter', async () => {
  const props = setup();
  userEvent.type(keywordInput(), 'sea{enter}');
  userEvent.type(keywordInput(), 'sun');
  userEvent.click(screen.getByRole('button', { name: 'Query' }));
  expect(await submittedKeywords(props)).toBe('sea, sun');
  expect(screen.getByRole('button', { name: 'Remove sun' })).toBeInTheDocument();
});

test('splits typed and pasted commas into keywords and skips duplicates', async () => {
  const props = setup();
  userEvent.paste(keywordInput(), 'sea, Sun,, sea, mountain');
  expect(keywordInput()).toHaveValue('mountain');
  userEvent.type(keywordInput(), ',SEA,');
  userEvent.click(screen.getByRole('button', { name: 'Query' }));
  expect(await submittedKeywords(props)).toBe('sea, Sun, mountain');
});

test('removes keywords with Backspace in an empty field and with their remove button', async () => {
  const props = setup();
  for (const word of ['sea', 'sun', 'sky']) userEvent.type(keywordInput(), `${word}{enter}`);
  userEvent.type(keywordInput(), '{backspace}');
  expect(screen.queryByRole('button', { name: 'Remove sky' })).not.toBeInTheDocument();
  userEvent.click(screen.getByRole('button', { name: 'Remove sea' }));
  userEvent.click(screen.getByRole('button', { name: 'Query' }));
  expect(await submittedKeywords(props)).toBe('sun');
});
