import { render, screen, waitFor } from '@testing-library/react';
import TicketList from '../pages/TicketList';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import axios from 'axios';
import { useAuthStore } from '../store/authStore';

// Mock axios
vi.mock('axios');

// Mock useAuthStore
vi.mock('../store/authStore', () => ({
  useAuthStore: vi.fn()
}));

// Mock react-router-dom
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    Link: ({ children, to }) => <a href={to}>{children}</a>
  };
});

describe('TicketList Component', () => {
  let setAuthMock;

  beforeEach(() => {
    // Reset mocks before each test
    vi.resetAllMocks();
    setAuthMock = vi.fn();
    useAuthStore.mockReturnValue({
      token: 'mock-token',
      role: 'user',
      setAuth: setAuthMock,
      logout: vi.fn()
    });
  });

  afterEach(() => {
    // Cleanup after each test
    vi.clearAllMocks();
  });

  it('renders ticket list with loading state', () => {
    render(<TicketList />, { wrapper: MemoryRouter });
    expect(screen.getByText('Tickets')).toBeInTheDocument();
    expect(screen.getByText('Create Ticket')).toBeInTheDocument();
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('displays tickets after successful fetch', async () => {
    // Mock successful API response
    const mockTickets = [
      { _id: '1', title: 'Test Ticket 1', status: 'open', category: 'other' },
      { _id: '2', title: 'Test Ticket 2', status: 'resolved', category: 'billing' }
    ];
    axios.get.mockResolvedValue({ data: mockTickets });

    render(<TicketList />, { wrapper: MemoryRouter });

    await waitFor(() => {
      expect(axios.get).toHaveBeenCalledWith('http://localhost:8080/api/tickets', {
        headers: { Authorization: 'Bearer mock-token' }
      });
      expect(screen.getByText('Test Ticket 1')).toBeInTheDocument();
      expect(screen.getByText('Test Ticket 2')).toBeInTheDocument();
      expect(screen.getByText('Status: open')).toBeInTheDocument();
      expect(screen.getByText('Status: resolved')).toBeInTheDocument();
      expect(screen.getByText('Category: other')).toBeInTheDocument();
      expect(screen.getByText('Category: billing')).toBeInTheDocument();
      expect(screen.getAllByText('View Details').length).toBe(2);
    });
  });

  it('displays no tickets message when empty', async () => {
    // Mock empty API response
    axios.get.mockResolvedValue({ data: [] });

    render(<TicketList />, { wrapper: MemoryRouter });

    await waitFor(() => {
      expect(axios.get).toHaveBeenCalledWith('http://localhost:8080/api/tickets', {
        headers: { Authorization: 'Bearer mock-token' }
      });
      expect(screen.getByText('No tickets found.')).toBeInTheDocument();
    });
  });

  it('create ticket button links to new ticket page', () => {
    render(<TicketList />, { wrapper: MemoryRouter });
    const createButton = screen.getByText('Create Ticket');
    expect(createButton).toHaveAttribute('href', '/tickets/new');
  });
});