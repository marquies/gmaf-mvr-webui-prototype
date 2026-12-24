import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Filter from './filter';

test('labels the date fields and the type filter, and reports the filename filter', () => {
  const setFilter = jest.fn();
  render(<Filter setFilter={setFilter} />);
  expect(screen.getByLabelText('Creation Date From')).toBeInTheDocument();
  expect(screen.getByLabelText('Creation Date To')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Filter by type No type filter' })).toBeInTheDocument();
  userEvent.type(screen.getByLabelText('Filter by filename'), 's');
  expect(setFilter).toHaveBeenLastCalledWith({ name: 's', fromDate: null, toDate: null, type: '' });
});
