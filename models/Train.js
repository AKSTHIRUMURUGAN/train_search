import mongoose from 'mongoose';

const StopSchema = new mongoose.Schema({
  station: {
    type: String,
    required: true
  },
  distanceFromPrevious: {
    type: Number,
    required: true,
    default: 0
  },
  departureTime: {
    type: String,
    required: true
  },
  arrivalTime: {
    type: String,
    default: null
  }
});

const TrainSchema = new mongoose.Schema({
  trainName: {
    type: String,
    required: true,
    unique: true
  },
  trainNumber: {
    type: String,
    required: true,
    unique: true
  },
  stops: [StopSchema]
}, {
  timestamps: true
});

// Create indexes for better query performance
TrainSchema.index({ 'stops.station': 1 });
TrainSchema.index({ trainNumber: 1 });

export default mongoose.models.Train || mongoose.model('Train', TrainSchema);
