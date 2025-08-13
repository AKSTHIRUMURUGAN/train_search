import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import Home from '../../app/page'

// Mock AOS
jest.mock('aos', () => ({
  init: jest.fn(),
  refresh: jest.fn()
}))

// Mock framer-motion
jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }) => <div {...props}>{children}</div>,
    footer: ({ children, ...props }) => <footer {...props}>{children}</footer>
  },
  AnimatePresence: ({ children }) => <div>{children}</div>
}))

global.fetch = jest.fn()

describe('TrainSearch Component', () => {
  beforeEach(() => {
    fetch.mockClear()
  })

  it('renders the main heading', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ stations: [] })
    })

    await act(async () => {
      render(<Home />)
    })
    
    expect(screen.getByText('RailConnect')).toBeInTheDocument()
  })

  it('displays station dropdowns', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ stations: ['Mumbai', 'Delhi', 'Bangalore'] })
    })

    await act(async () => {
      render(<Home />)
    })
    
    await waitFor(() => {
      expect(screen.getByText('Departure Station')).toBeInTheDocument()
      expect(screen.getByText('Arrival Station')).toBeInTheDocument()
    })
  })

  it('shows error when searching without selecting stations', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ stations: ['Mumbai', 'Delhi'] })
    })

    await act(async () => {
      render(<Home />)
    })
    
    const searchButton = await screen.findByText('Find Trains')
    
    await act(async () => {
      fireEvent.click(searchButton)
    })

    await waitFor(() => {
      expect(screen.getByText('Please select both source and destination stations')).toBeInTheDocument()
    })
  })

  it('displays search form elements', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ stations: ['Mumbai', 'Delhi', 'Bangalore'] })
    })

    await act(async () => {
      render(<Home />)
    })
    
    await waitFor(() => {
      expect(screen.getByText('Plan Your Journey')).toBeInTheDocument()
      expect(screen.getByText('Find Trains')).toBeInTheDocument()
      expect(screen.getByText('Sort Results By')).toBeInTheDocument()
    })
  })
})
