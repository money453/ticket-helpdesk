import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Login from '../pages/Login';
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

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate
  };
});

describe('Login Component', () => {
  let setAuthMock;

  beforeEach(() => {
    // Reset mocks before each test
    vi.resetAllMocks();
    setAuthMock = vi.fn();
    useAuthStore.mockReturnValue({
      setAuth: setAuthMock,
      logout: vi.fn(),
      token: null,
      role: null
    });
  });

  afterEach(() => {
    // Cleanup after each test
    vi.clearAllMocks();
  });

  it('renders login form', () => {
    render(<Login />, { wrapper: MemoryRouter });
    expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
    expect(screen.getByText('Login')).toBeInTheDocument();
  });

  it('updates input fields', () => {
    render(<Login />, { wrapper: MemoryRouter });
    const emailInput = screen.getByPlaceholderText('Email');
    const passwordInput = screen.getByPlaceholderText('Password');

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'test123' } });

    expect(emailInput.value).toBe('test@example.com');
    expect(passwordInput.value).toBe('test123');
  });

  it('handles successful login and navigates to tickets', async () => {
    // Mock successful API response
    axios.post.mockResolvedValue({
      data: { token: 'mock-token' }
    });

    render(<Login />, { wrapper: MemoryRouter });

    const emailInput = screen.getByPlaceholderText('Email');
    const passwordInput = screen.getByPlaceholderText('Password');
    const submitButton = screen.getByText('Login');

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'test123' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        'http://localhost:8080/api/auth/login',
        { email: 'test@example.com', password: 'test123' }
      );
      expect(setAuthMock).toHaveBeenCalledWith('mock-token', 'user');
      expect(mockNavigate).toHaveBeenCalledWith('/tickets');
    });
  });

  it('displays error message on failed login', async () => {
    // Mock failed API response
    axios.post.mockRejectedValue({
      response: { data: { error: 'Invalid credentials' } }
    });

    render(<Login />, { wrapper: MemoryRouter });

    const emailInput = screen.getByPlaceholderText('Email');
    const passwordInput = screen.getByPlaceholderText('Password');
    const submitButton = screen.getByText('Login');

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'wrong' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
    });
  });
});