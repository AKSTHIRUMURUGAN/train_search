import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/mongodb';
import Train from '../../../models/Train';

export async function GET() {
  try {
    await dbConnect();
    
    // Get all unique stations from all trains
    const trains = await Train.find({}, { stops: 1 });
    const stationsSet = new Set();
    
    trains.forEach(train => {
      train.stops.forEach(stop => {
        stationsSet.add(stop.station);
      });
    });
    
    const stations = Array.from(stationsSet).sort();
    
    return NextResponse.json({ stations });
  } catch (error) {
    console.error('Error fetching stations:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
