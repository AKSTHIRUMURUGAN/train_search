import mongoose from 'mongoose';
import Train from '../models/Train.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/train_search';

// Sample Indian cities and towns for realistic data
const cities = [
  'Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune', 'Ahmedabad',
  'Surat', 'Jaipur', 'Lucknow', 'Kanpur', 'Nagpur', 'Indore', 'Thane', 'Bhopal',
  'Visakhapatnam', 'Pimpri', 'Patna', 'Vadodara', 'Ghaziabad', 'Ludhiana', 'Agra',
  'Nashik', 'Faridabad', 'Meerut', 'Rajkot', 'Kalyan', 'Vasai', 'Varanasi',
  'Srinagar', 'Aurangabad', 'Dhanbad', 'Amritsar', 'Navi Mumbai', 'Allahabad',
  'Ranchi', 'Howrah', 'Coimbatore', 'Jabalpur', 'Gwalior', 'Vijayawada', 'Jodhpur',
  'Madurai', 'Raipur', 'Kota', 'Chandigarh', 'Guwahati', 'Solapur', 'Hubli',
  'Tiruchirappalli', 'Bareilly', 'Mysore', 'Tiruppur', 'Gurgaon', 'Aligarh',
  'Jalandhar', 'Bhubaneswar', 'Salem', 'Warangal', 'Guntur', 'Bhiwandi', 'Saharanpur',
  'Gorakhpur', 'Bikaner', 'Amravati', 'Noida', 'Jamshedpur', 'Bhilai', 'Cuttack',
  'Firozabad', 'Kochi', 'Nellore', 'Bhavnagar', 'Dehradun', 'Durgapur', 'Asansol',
  'Rourkela', 'Nanded', 'Kolhapur', 'Ajmer', 'Akola', 'Gulbarga', 'Jamnagar',
  'Ujjain', 'Loni', 'Siliguri', 'Jhansi', 'Ulhasnagar', 'Jammu', 'Sangli',
  'Mangalore', 'Erode', 'Belgaum', 'Ambattur', 'Tirunelveli', 'Malegaon', 'Gaya',
  'Jalgaon', 'Udaipur', 'Maheshtala', 'Davanagere', 'Kozhikode', 'Kurnool', 'Rajpur',
  'Rajahmundry', 'Bokaro', 'South Dumdum', 'Bellary', 'Patiala', 'Gopalpur',
  'Agartala', 'Bhagalpur', 'Muzaffarnagar', 'Bhatpara', 'Panihati', 'Latur',
  'Dhule', 'Rohtak', 'Korba', 'Bhilwara', 'Berhampur', 'Muzaffarpur', 'Ahmednagar',
  'Mathura', 'Kollam', 'Avadi', 'Kadapa', 'Kamarhati', 'Sambalpur', 'Bilaspur',
  'Shahjahanpur', 'Satara', 'Bijapur', 'Rampur', 'Shivamogga', 'Chandrapur',
  'Junagadh', 'Thrissur', 'Alwar', 'Bardhaman', 'Kulti', 'Kakinada', 'Nizamabad',
  'Parbhani', 'Tumkur', 'Khammam', 'Ozhukarai', 'Bihar Sharif', 'Panipat',
  'Darbhanga', 'Bally', 'Aizawl', 'Dewas', 'Ichalkaranji', 'Karnal', 'Bathinda',
  'Jalna', 'Eluru', 'Kirari', 'Baranagar', 'Purnia', 'Satna', 'Mau', 'Sonipat',
  'Farrukhabad', 'Sagar', 'Rourkela', 'Durg', 'Imphal', 'Ratlam', 'Hapur',
  'Arrah', 'Anantapur', 'Karimnagar', 'Etawah', 'Ambernath', 'North Dumdum',
  'Bharatpur', 'Begusarai', 'New Delhi', 'Gandhidham', 'Baranagar', 'Tiruvottiyur',
  'Puducherry', 'Sikar', 'Thoothukudi', 'Rewa', 'Mirzapur', 'Raichur', 'Pali',
  'Ramagundam', 'Silchar', 'Orai', 'Tenali', 'Jorhat', 'Karaikudi', 'Pathankot',
  'Bidar', 'Wardha', 'Jagdalpur', 'Angul', 'Bongaigaon', 'Kishangarh', 'Vellore',
  'Mahbubnagar', 'Naihati', 'Hoshiarpur', 'Surendranagar', 'Kharagpur', 'Dindigul',
  'Saharsa', 'Dibrugarh', 'Jorhat', 'Hazaribagh', 'Hindupur', 'Nagaon', 'Sasaram',
  'Hajipur', 'Bhusawal', 'Raiganj', 'Kishanganj', 'Suryapet', 'Jamalpur', 'Kavali',
  'Tadepalligudem', 'Amaravati', 'Buxar', 'Jehanabad', 'Aurangabad'
];

// Generate random time in HH:MM format
function generateRandomTime() {
  const hours = Math.floor(Math.random() * 24);
  const minutes = Math.floor(Math.random() * 60);
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

// Generate random distance between 50-500 km
function generateRandomDistance() {
  return Math.floor(Math.random() * 450) + 50;
}

// Generate a random route with 3-8 stops
function generateRoute() {
  const numStops = Math.floor(Math.random() * 6) + 3; // 3-8 stops
  const shuffledCities = [...cities].sort(() => 0.5 - Math.random());
  const selectedCities = shuffledCities.slice(0, numStops);
  
  const stops = [];
  let currentTime = generateRandomTime();
  
  for (let i = 0; i < selectedCities.length; i++) {
    const stop = {
      station: selectedCities[i],
      distanceFromPrevious: i === 0 ? 0 : generateRandomDistance(),
      departureTime: currentTime,
      arrivalTime: i === 0 ? null : currentTime
    };
    
    stops.push(stop);
    
    // Add 1-4 hours for next stop
    const [hours, minutes] = currentTime.split(':').map(Number);
    const additionalHours = Math.floor(Math.random() * 4) + 1;
    const additionalMinutes = Math.floor(Math.random() * 60);
    
    let newHours = hours + additionalHours;
    let newMinutes = minutes + additionalMinutes;
    
    if (newMinutes >= 60) {
      newHours += Math.floor(newMinutes / 60);
      newMinutes = newMinutes % 60;
    }
    
    newHours = newHours % 24;
    currentTime = `${newHours.toString().padStart(2, '0')}:${newMinutes.toString().padStart(2, '0')}`;
  }
  
  return stops;
}

// Generate train names
const trainPrefixes = ['Rajdhani', 'Shatabdi', 'Duronto', 'Garib Rath', 'Jan Shatabdi', 'Intercity', 'Mail', 'Express', 'Passenger', 'Superfast'];
const trainSuffixes = ['Express', 'Special', 'Link', 'Passenger', 'Mail', 'Fast'];

function generateTrainName(index) {
  const prefix = trainPrefixes[Math.floor(Math.random() * trainPrefixes.length)];
  const suffix = trainSuffixes[Math.floor(Math.random() * trainSuffixes.length)];
  return `${prefix} ${suffix}`;
}

function generateTrainNumber(index) {
  return `${(12000 + index).toString()}`;
}

async function generateTestData() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');
    
    // Clear existing data
    console.log('Clearing existing train data...');
    await Train.deleteMany({});
    
    console.log('Generating 1000 trains with routes...');
    const trains = [];
    
    for (let i = 0; i < 1000; i++) {
      const train = {
        trainName: generateTrainName(i),
        trainNumber: generateTrainNumber(i),
        stops: generateRoute()
      };
      
      trains.push(train);
      
      if ((i + 1) % 100 === 0) {
        console.log(`Generated ${i + 1} trains...`);
      }
    }
    
    console.log('Inserting trains into database...');
    await Train.insertMany(trains);
    
    console.log('✅ Successfully generated and inserted 1000 trains!');
    
    // Display some statistics
    const totalTrains = await Train.countDocuments();
    const sampleTrain = await Train.findOne();
    
    console.log(`\n📊 Statistics:`);
    console.log(`Total trains in database: ${totalTrains}`);
    console.log(`Total unique stations: ${cities.length}`);
    console.log(`\n🚂 Sample train:`);
    console.log(`Name: ${sampleTrain.trainName}`);
    console.log(`Number: ${sampleTrain.trainNumber}`);
    console.log(`Stops: ${sampleTrain.stops.length}`);
    console.log(`Route: ${sampleTrain.stops.map(s => s.station).join(' → ')}`);
    
  } catch (error) {
    console.error('Error generating test data:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
}

// Run the script
generateTestData();
