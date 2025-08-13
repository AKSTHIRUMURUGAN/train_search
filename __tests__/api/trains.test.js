/**
 * @jest-environment node
 */

import { GET } from '../../app/api/trains/route'
import dbConnect from '../../lib/mongodb'
import Train from '../../models/Train'

jest.mock('../../lib/mongodb')
jest.mock('../../models/Train')

// Mock NextResponse
jest.mock('next/server', () => ({
  NextResponse: {
    json: jest.fn((data, init) => ({
      json: async () => data,
      status: init?.status || 200,
      ok: (init?.status || 200) < 400
    }))
  }
}))

describe('/api/trains', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should return trains for valid source and destination', async () => {
    const mockTrains = [
      {
        trainName: 'Express Train',
        trainNumber: '12345',
        stops: [
          { station: 'Mumbai', distanceFromPrevious: 0, departureTime: '09:00' },
          { station: 'Pune', distanceFromPrevious: 150, departureTime: '12:00' }
        ]
      }
    ]

    dbConnect.mockResolvedValue()
    Train.find.mockResolvedValue(mockTrains)

    const mockRequest = {
      url: 'http://localhost:3000/api/trains?source=Mumbai&destination=Pune&sortBy=price'
    }
    
    const response = await GET(mockRequest)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.trains).toHaveLength(1)
    expect(data.trains[0].trainName).toBe('Express Train')
  })

  it('should return 400 for missing source or destination', async () => {
    const mockRequest = {
      url: 'http://localhost:3000/api/trains?source=Mumbai'
    }
    
    const response = await GET(mockRequest)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('Source and destination are required')
  })

  it('should return empty array when no trains found', async () => {
    dbConnect.mockResolvedValue()
    Train.find.mockResolvedValue([])

    const mockRequest = {
      url: 'http://localhost:3000/api/trains?source=Mumbai&destination=Delhi&sortBy=price'
    }
    
    const response = await GET(mockRequest)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.trains).toHaveLength(0)
  })
})
