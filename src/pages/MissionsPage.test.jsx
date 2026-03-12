import React from 'react';
import { render, screen } from '../test-utils';
import '@testing-library/jest-dom';
import MissionsPage from './MissionsPage';

jest.mock('../api', () => ({
  missionsAPI: {
    rechercher: jest.fn(() =>
      Promise.resolve({ data: { data: { content: [] } } })
    ),
  },
}));

test('renders missions page', () => {
  render(<MissionsPage />);
  const titleElement = screen.getByText(/missions.title/i);
  expect(titleElement).toBeInTheDocument();
});
