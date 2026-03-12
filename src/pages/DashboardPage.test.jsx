import React from 'react';
import { render, screen } from '../test-utils';
import '@testing-library/jest-dom';
import DashboardPage from './DashboardPage';

jest.mock('../api', () => ({
  missionsAPI: {
    getNouvelles: jest.fn(() => Promise.resolve({ data: { data: [] } })),
    getNonCloturees: jest.fn(() => Promise.resolve({ data: { data: [] } })),
    getRefusees: jest.fn(() => Promise.resolve({ data: { data: [] } })),
    getEnCarence: jest.fn(() => Promise.resolve({ data: { data: [] } })),
    getMissions: jest.fn(() =>
      Promise.resolve({ data: { data: { content: [] } } })
    ),
  },
  notesAPI: {
    getMesNotes: jest.fn(() => Promise.resolve({ data: [] })),
  },
  notificationsAPI: {
    getAll: jest.fn(() => Promise.resolve({ data: [] })),
    getUnreadCount: jest.fn(() => Promise.resolve({ data: { count: 0 } })),
  },
}));

test('renders dashboard page', () => {
  render(<DashboardPage />);
  const titleElement = screen.getByText(/dashboard.title/i);
  expect(titleElement).toBeInTheDocument();
});
