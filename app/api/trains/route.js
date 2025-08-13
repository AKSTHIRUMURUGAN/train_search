import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/mongodb';
import Train from '../../../models/Train';

export async function GET(request) {
  try {
    await dbConnect();
    
    const { searchParams } = new URL(request.url);
    const source = searchParams.get('source');
    const destination = searchParams.get('destination');
    const sortBy = searchParams.get('sortBy') || 'price'; // price or time
    
    if (!source || !destination) {
      return NextResponse.json({ error: 'Source and destination are required' }, { status: 400 });
    }

    // Find all trains that have both source and destination stations
    const trains = await Train.find({
      'stops.station': { $all: [source, destination] }
    });

    const results = [];
    const PRICE_PER_KM = 1.25;

    for (const train of trains) {
      const sourceIndex = train.stops.findIndex(stop => stop.station === source);
      const destIndex = train.stops.findIndex(stop => stop.station === destination);
      
      // Check if source comes before destination
      if (sourceIndex !== -1 && destIndex !== -1 && sourceIndex < destIndex) {
        // Calculate total distance from source to destination
        let totalDistance = 0;
        for (let i = sourceIndex + 1; i <= destIndex; i++) {
          totalDistance += train.stops[i].distanceFromPrevious;
        }
        
        const price = totalDistance * PRICE_PER_KM;
        
        results.push({
          trainName: train.trainName,
          trainNumber: train.trainNumber,
          departureTime: train.stops[sourceIndex].departureTime,
          arrivalTime: train.stops[destIndex].departureTime,
          distance: totalDistance,
          price: price,
          source: source,
          destination: destination
        });
      }
    }

    // Sort results
    if (sortBy === 'price') {
      results.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'time') {
      results.sort((a, b) => {
        const timeA = new Date(`1970-01-01T${a.departureTime}:00`);
        const timeB = new Date(`1970-01-01T${b.departureTime}:00`);
        return timeA - timeB;
      });
    }

    return NextResponse.json({ trains: results });
  } catch (error) {
    console.error('Error searching trains:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
