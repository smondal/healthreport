import { render, screen, waitFor } from '@testing-library/react';
import { HealthMetricsSection } from '../HealthMetricsSection';

// Mock fetch
global.fetch = jest.fn();

describe('HealthMetricsSection', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders skeleton while loading', () => {
    (global.fetch as jest.Mock).mockImplementation(() =>
      new Promise(() => {}) // Never resolves
    );
    render(<HealthMetricsSection reportId="test-report-123" />);
    expect(screen.getByTestId('metrics-skeleton')).toBeInTheDocument();
  });

  it('renders metrics after loading successfully', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          metrics: [
            {
              name: 'Blood Pressure',
              value: '120',
              unit: 'mmHg',
              status: 'normal',
            },
            {
              name: 'Heart Rate',
              value: '72',
              unit: 'bpm',
              status: 'warning',
            },
            {
              name: 'Blood Sugar',
              value: '150',
              unit: 'mg/dL',
              status: 'alert',
            },
          ],
        }),
    });
    render(<HealthMetricsSection reportId="test-report-123" />);
    await waitFor(() => {
      expect(screen.getByText('Blood Pressure')).toBeInTheDocument();
      expect(screen.getByText('120')).toBeInTheDocument();
      expect(screen.getByText('Heart Rate')).toBeInTheDocument();
      expect(screen.getByText('72')).toBeInTheDocument();
    });
  });

  it('renders empty state when no metrics available', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ metrics: [] }),
    });
    render(<HealthMetricsSection reportId="test-report-123" />);
    await waitFor(() => {
      expect(screen.getByText('No health metrics available')).toBeInTheDocument();
    });
  });
});
