import { render, screen, waitFor } from '@testing-library/react';
import { RecentReportCard } from '../RecentReportCard';

global.fetch = jest.fn();

describe('RecentReportCard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders skeleton while loading', () => {
    (global.fetch as jest.Mock).mockImplementation(() =>
      new Promise(() => {})
    );
    render(<RecentReportCard />);
    expect(screen.getByTestId('report-card-skeleton')).toBeInTheDocument();
  });

  it('renders recent report after loading', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          id: '123',
          name: 'Blood Test',
          created_at: '2026-09-01',
          status: 'Analysis Complete',
          key_findings: ['Glucose: 120 mg/dL', 'BP: Normal'],
          analysis_summary: 'Overall health is good',
        }),
    });
    render(<RecentReportCard />);
    await waitFor(() => {
      expect(screen.getByText('Latest Report')).toBeInTheDocument();
      expect(screen.getByText('Blood Test')).toBeInTheDocument();
    });
  });

  it('renders "No reports" message when empty', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(null),
    });
    render(<RecentReportCard />);
    await waitFor(() => {
      expect(screen.getByText(/no reports yet/i)).toBeInTheDocument();
    });
  });
});
