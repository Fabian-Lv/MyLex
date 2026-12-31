import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import StudyMapPage from '../../src/pages/dashboard/StudyMapPage';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate
  };
});

describe('StudyMapPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the initial overview slide and slide counter', () => {
    render(
      <MemoryRouter>
        <StudyMapPage />
      </MemoryRouter>
    );

    expect(screen.getByText('MyLex Comprehensive Learning Map')).toBeInTheDocument();
    expect(screen.getByText('Theory & Grammar')).toBeInTheDocument();
    expect(screen.getByText(/\/\s*8/)).toBeInTheDocument();
  });

  it('navigates between slides with Next and Previous buttons', async () => {
    render(
      <MemoryRouter>
        <StudyMapPage />
      </MemoryRouter>
    );

    const nextBtn = screen.getByRole('button', { name: /Next/i });
    const prevBtn = screen.getByRole('button', { name: /Previous/i });

    expect(prevBtn).toBeDisabled();

    fireEvent.click(nextBtn);
    expect(await screen.findByText('Grammar Roadmap: Master Theory from A1 to C2')).toBeInTheDocument();
    expect(prevBtn).not.toBeDisabled();

    fireEvent.click(prevBtn);
    expect(await screen.findByText('MyLex Comprehensive Learning Map')).toBeInTheDocument();
  });

  it('navigates back to dashboard when Dashboard button is clicked', () => {
    render(
      <MemoryRouter>
        <StudyMapPage />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Dashboard/i }));
    expect(mockNavigate).toHaveBeenCalledWith('/app/dashboard');
  });
});
