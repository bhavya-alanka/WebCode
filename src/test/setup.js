import React from 'react';
import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

vi.mock('react-chartjs-2', () => ({
  Doughnut: ({ data }) =>
    React.createElement('div', {
      'data-testid': 'doughnut-chart',
      'data-labels': JSON.stringify(data?.labels || []),
      'data-values': JSON.stringify(data?.datasets?.[0]?.data || []),
    }),
  Bar: ({ data }) =>
    React.createElement('div', {
      'data-testid': 'bar-chart',
      'data-labels': JSON.stringify(data?.labels || []),
      'data-values': JSON.stringify(data?.datasets?.[0]?.data || []),
    }),
}));

beforeEach(() => {
  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.clear();
  }
});

afterEach(() => {
  cleanup();
});
