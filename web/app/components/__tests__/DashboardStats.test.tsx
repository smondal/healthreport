import { render, screen, waitFor } from '@testing-library/react';
import { DashboardStats } from '../DashboardStats';

// Mock fetch
global.fetch = jest.fn();

describe('DashboardStats', () => {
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
    render(<DashboardStats />);
    expect(screen.getByTestId('stats-skeleton')).toBeInTheDocument();
  });

  it('renders stats after loading', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          reports_count: 5,
          available_doctors: 12,
          health_status: 'Good',
        }),
    });
    render(<DashboardStats />);
    await waitFor(() => {
      expect(screen.getByText('5')).toBeInTheDocument();
      expect(screen.getByText('12')).toBeInTheDocument();
      expect(screen.getByText('Good')).toBeInTheDocument();
    });
  });

  it('renders error state on fetch failure', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));
    render(<DashboardStats />);
    await waitFor(() => {
      expect(screen.getByText(/failed to load/i)).toBeInTheDocument();
    });
  });

  it('calls onFindDoctorsClick when button clicked', async () => {
    const mockClick = jest.fn();
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          reports_count: 5,
          available_doctors: 12,
          health_status: 'Good',
        }),
    });
    const { getByRole } = render(<DashboardStats onFindDoctorsClick={mockClick} />);
    await waitFor(() => {
      const button = getByRole('button', { name: /find doctors/i });
      expect(button).toBeInTheDocument();
      button.click();
      expect(mockClick).toHaveBeenCalled();
    });
  });
});
