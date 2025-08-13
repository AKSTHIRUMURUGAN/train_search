'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Train, Clock, MapPin, IndianRupee, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AOS from 'aos';
import 'aos/dist/aos.css';

export default function Home() {
  const [stations, setStations] = useState([]);
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sortBy, setSortBy] = useState('price');
  const [error, setError] = useState('');

  useEffect(() => {
    AOS.init({
      duration: 800,
      easing: 'ease-in-out',
      once: true,
    });
    fetchStations();
  }, []);

  const fetchStations = async () => {
    try {
      const response = await fetch('/api/stations');
      const data = await response.json();
      if (response.ok) {
        setStations(data.stations);
      } else {
        setError('Failed to fetch stations');
      }
    } catch (error) {
      setError('Error fetching stations');
    }
  };

  const searchTrains = async () => {
    if (!source || !destination) {
      setError('Please select both source and destination stations');
      return;
    }

    if (source === destination) {
      setError('Source and destination cannot be the same');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const response = await fetch(`/api/trains?source=${encodeURIComponent(source)}&destination=${encodeURIComponent(destination)}&sortBy=${sortBy}`);
      const data = await response.json();
      
      if (response.ok) {
        setTrains(data.trains);
        if (data.trains.length === 0) {
          setError('No trains available for the selected route');
        }
      } else {
        setError(data.error || 'Failed to search trains');
      }
    } catch (error) {
      setError('Error searching trains');
    } finally {
      setLoading(false);
    }
  };

  const handleSortChange = (newSortBy) => {
    setSortBy(newSortBy);
    if (trains.length > 0) {
      searchTrains();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <motion.div 
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-4 mb-6">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            >
              <Train className="h-12 w-12 text-blue-600" />
            </motion.div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              RailConnect
            </h1>
          </div>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Discover seamless train journeys across India with real-time search and smart pricing
          </p>
        </motion.div>

        <Card className="max-w-6xl mx-auto mb-8 shadow-xl border-0 bg-white/80 backdrop-blur-sm" data-aos="fade-up">
          <CardHeader className="pb-4">
            <CardTitle className="text-2xl text-center text-slate-800">Plan Your Journey</CardTitle>
            <CardDescription className="text-center text-slate-600">
              Select your departure and arrival stations to find the best trains
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-blue-600" />
                  Departure Station
                </label>
                <Select value={source} onValueChange={setSource}>
                  <SelectTrigger className="h-12 border-slate-200 focus:border-blue-500">
                    <SelectValue placeholder="Choose departure station" />
                  </SelectTrigger>
                  <SelectContent>
                    {stations.map((station) => (
                      <SelectItem key={station} value={station}>
                        {station}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-purple-600" />
                  Arrival Station
                </label>
                <Select value={destination} onValueChange={setDestination}>
                  <SelectTrigger className="h-12 border-slate-200 focus:border-purple-500">
                    <SelectValue placeholder="Choose arrival station" />
                  </SelectTrigger>
                  <SelectContent>
                    {stations.map((station) => (
                      <SelectItem key={station} value={station}>
                        {station}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  Sort Results By
                </label>
                <Select value={sortBy} onValueChange={handleSortChange}>
                  <SelectTrigger className="h-12 border-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="price">Price (Low to High)</SelectItem>
                    <SelectItem value="time">Departure Time</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button 
                onClick={searchTrains}
                disabled={loading}
                className="h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold shadow-lg transition-all duration-300 transform hover:scale-105"
                size="lg"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    <Search className="h-5 w-5 mr-2" />
                    Find Trains
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="max-w-4xl mx-auto mb-6"
            >
              <Card className="border-red-200 bg-red-50">
                <CardContent className="pt-6">
                  <p className="text-red-700 text-center font-medium">{error}</p>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {trains.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="max-w-6xl mx-auto"
            >
              <div className="mb-8 text-center" data-aos="fade-up">
                <h2 className="text-3xl font-bold text-slate-800 mb-2">
                  Available Trains ({trains.length})
                </h2>
                <div className="flex items-center justify-center gap-2 text-slate-600">
                  <span className="font-medium">{source}</span>
                  <ArrowRight className="h-5 w-5" />
                  <span className="font-medium">{destination}</span>
                </div>
              </div>
              
              <div className="space-y-6">
                {trains.map((train, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    data-aos="fade-right"
                    data-aos-delay={index * 100}
                  >
                    <Card className="hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 bg-white/90 backdrop-blur-sm border-0 shadow-lg">
                      <CardContent className="p-8">
                        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-center">
                          <div className="text-center lg:text-left">
                            <h3 className="text-xl font-bold text-slate-800 mb-1">{train.trainName}</h3>
                            <p className="text-slate-500 font-medium">{train.trainNumber}</p>
                          </div>
                          
                          <div className="flex items-center justify-center gap-3 p-4 bg-blue-50 rounded-lg">
                            <Clock className="h-6 w-6 text-blue-600" />
                            <div className="text-center">
                              <div className="font-bold text-lg text-slate-800">
                                {train.departureTime} - {train.arrivalTime}
                              </div>
                              <div className="text-sm text-slate-600">Departure - Arrival</div>
                            </div>
                          </div>
                          
                          <div className="text-center p-4 bg-purple-50 rounded-lg">
                            <div className="font-bold text-2xl text-purple-600">{train.distance}</div>
                            <div className="text-sm text-slate-600 font-medium">Kilometers</div>
                          </div>
                          
                          <div className="text-center p-4 bg-green-50 rounded-lg">
                            <div className="flex items-center justify-center gap-1 font-bold text-2xl text-green-600">
                              <IndianRupee className="h-6 w-6" />
                              {train.price.toFixed(2)}
                            </div>
                            <div className="text-sm text-slate-600 font-medium">Total Fare</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.footer 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-center mt-16 text-slate-500"
        >
          <p className="text-lg">Built with Next.js, MongoDB, and modern web technologies</p>
        </motion.footer>
      </div>
    </div>
  );
}
