import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  Search, 
  MapPin, 
  Phone, 
  Clock, 
  Navigation, 
  GraduationCap, 
  Compass, 
  AlertCircle,
  HelpCircle,
  CheckCircle,
  RefreshCw,
  Info
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface HelpCenter {
  id: string;
  name: string;
  city: string;
  district: string;
  type: string;
  address: string;
  contact: string;
  operational: string;
  lat: number;
  lng: number;
}

const CITY_COORDS: Record<string, { lat: number; lng: number }> = {
  raichur: { lat: 16.2024, lng: 77.3619 },
  bangalore: { lat: 12.9716, lng: 77.5946 },
  mysore: { lat: 12.2958, lng: 76.6394 },
  belgaum: { lat: 15.8497, lng: 74.4977 },
  belagavi: { lat: 15.8497, lng: 74.4977 },
  bellary: { lat: 15.1394, lng: 76.9214 },
  ballari: { lat: 15.1394, lng: 76.9214 },
  gulbarga: { lat: 17.3297, lng: 76.8343 },
  kalaburagi: { lat: 17.3297, lng: 76.8343 },
  hubli: { lat: 15.3647, lng: 75.1240 },
  dharwad: { lat: 15.4589, lng: 75.0078 },
  davangere: { lat: 14.4644, lng: 75.9218 },
  tumkur: { lat: 13.3379, lng: 77.1173 },
  tumakuru: { lat: 13.3379, lng: 77.1173 },
  bidar: { lat: 17.9104, lng: 77.5199 },
  delhi: { lat: 28.6139, lng: 77.2090 },
  mumbai: { lat: 19.0760, lng: 72.8777 },
  chennai: { lat: 13.0827, lng: 80.2707 },
  hyderabad: { lat: 17.3850, lng: 78.4867 },
  pune: { lat: 18.5204, lng: 73.8567 },
  kolkata: { lat: 22.5726, lng: 88.3639 }
};

const ALL_CENTERS: HelpCenter[] = [
  // --- RAICHUR ---
  {
    id: 'rai-1',
    name: 'Karnataka One Center – Raichur',
    city: 'Raichur',
    district: 'Raichur',
    type: 'Karnataka One',
    address: 'Ambedkar Chowk, Near City Bus Stand, Raichur, Karnataka - 584101',
    contact: '+91 8532-225112',
    operational: '9:00 AM – 7:00 PM (Mon-Sat)',
    lat: 16.2035,
    lng: 77.3598
  },
  {
    id: 'rai-2',
    name: 'Nadakacheri Office – Raichur Hobli',
    city: 'Raichur',
    district: 'Raichur',
    type: 'Nadakacheri Center',
    address: 'Tehsildar Office Compound, Station Road, Raichur, Karnataka - 584101',
    contact: '+91 8532-226014',
    operational: '10:00 AM – 5:30 PM',
    lat: 16.2052,
    lng: 77.3630
  },
  {
    id: 'rai-3',
    name: 'CSC Digital Seva Center Raichur',
    city: 'Raichur',
    district: 'Raichur',
    type: 'Common Service Center (CSC)',
    address: 'Gunj Road, Opposite Gunj Market Block B, Raichur, Karnataka - 584102',
    contact: '+91 94821 54311',
    operational: '9:30 AM – 6:30 PM',
    lat: 16.1985,
    lng: 77.3654
  },
  {
    id: 'rai-4',
    name: 'District Scholarship Facilitation Desk',
    city: 'Raichur',
    district: 'Raichur',
    type: 'Government Scholarship Facilitation Center',
    address: 'Social Welfare Complex, Zahoor Nagar, Near DC Office, Raichur, Karnataka - 584101',
    contact: '+91 8532-231145',
    operational: '10:00 AM – 5:30 PM',
    lat: 16.2091,
    lng: 77.3524
  },

  // --- BANGALORE ---
  {
    id: 'blr-1',
    name: 'Bangalore One Hub Jayanagar',
    city: 'Bangalore',
    district: 'Bangalore',
    type: 'Karnataka One',
    address: '4th Block Complex, Near Jayanagar Metro Station, Bangalore, Karnataka - 560011',
    contact: '+91 80-22441011',
    operational: '8:00 AM – 8:00 PM (Daily)',
    lat: 12.9279,
    lng: 77.5824
  },
  {
    id: 'blr-2',
    name: 'Karnataka One Network – Whitefield',
    city: 'Bangalore',
    district: 'Bangalore',
    type: 'Karnataka One',
    address: 'Whitefield Main Road, Opposite Inner Circle park, Bangalore, Karnataka - 560066',
    contact: '+91 80-28452101',
    operational: '9:00 AM – 7:00 PM (Mon-Sat)',
    lat: 12.9723,
    lng: 77.7490
  },
  {
    id: 'blr-3',
    name: 'SSP Karnataka State Support Cell',
    city: 'Bangalore',
    district: 'Bangalore',
    type: 'SSP Karnataka Help Center',
    address: 'Directorate of Technical Education Complex, Palace Road, Bangalore, Karnataka - 560001',
    contact: '+91 80-22208888',
    operational: '10:00 AM – 5:30 PM',
    lat: 12.9815,
    lng: 77.5840
  },
  {
    id: 'blr-4',
    name: 'Common Service Center (CSC) – Indiranagar',
    city: 'Bangalore',
    district: 'Bangalore',
    type: 'Common Service Center (CSC)',
    address: 'Double Road, Stage 2, Near Indiranagar Club, Bangalore, Karnataka - 560038',
    contact: '+91 98865 31102',
    operational: '9:30 AM – 6:30 PM',
    lat: 12.9698,
    lng: 77.6415
  },

  // --- MYSORE ---
  {
    id: 'mys-1',
    name: 'Mysore One Digital Center',
    city: 'Mysore',
    district: 'Mysore',
    type: 'Karnataka One',
    address: 'Siddhartha Layout, Near Teresian College, Mysore, Karnataka - 570011',
    contact: '+91 821-2561102',
    operational: '8:00 AM – 8:00 PM',
    lat: 12.3025,
    lng: 76.6780
  },
  {
    id: 'mys-2',
    name: 'Nadakacheri Center - Chamundi Hobli',
    city: 'Mysore',
    district: 'Mysore',
    type: 'Nadakacheri Center',
    address: 'Taluk Panchayat Compound, Devaraja Mohalla, Mysore, Karnataka - 570001',
    contact: '+91 821-2443215',
    operational: '10:00 AM – 5:30 PM',
    lat: 12.3114,
    lng: 76.6491
  },
  {
    id: 'mys-3',
    name: 'District e-Governance Society Mysore',
    city: 'Mysore',
    district: 'Mysore',
    type: 'District e-Governance Center',
    address: 'DC Office Compound, Albert Victor Road, Mysore, Karnataka - 570005',
    contact: '+91 821-2422110',
    operational: '10:00 AM – 5:30 PM',
    lat: 12.3072,
    lng: 76.6548
  },

  // --- BELGAUM ---
  {
    id: 'bel-1',
    name: 'Belgaum One Helpdesk Tilakwadi',
    city: 'Belgaum',
    district: 'Belgaum',
    type: 'Karnataka One',
    address: 'Tilakwadi Main Road, Opposite Congress Well, Belagavi, Karnataka - 590006',
    contact: '+91 831-2401123',
    operational: '9:00 AM – 7:00 PM',
    lat: 15.8450,
    lng: 74.5020
  },
  {
    id: 'bel-2',
    name: 'District Welfare Office Belagavi',
    city: 'Belgaum',
    district: 'Belgaum',
    type: 'Government Scholarship Facilitation Center',
    address: 'Dr. B.R. Ambedkar Bhavan, Khanapur Road, Camp, Belagavi, Karnataka - 590001',
    contact: '+91 831-2421456',
    operational: '10:00 AM – 5:30 PM',
    lat: 15.8540,
    lng: 74.5050
  },

  // --- BELLARY ---
  {
    id: 'bly-1',
    name: 'Bellary One Center',
    city: 'Bellary',
    district: 'Bellary',
    type: 'Karnataka One',
    address: 'Infantry Road, Near Cantonment Board, Ballari, Karnataka - 583104',
    contact: '+91 8392-272101',
    operational: '9:00 AM – 7:00 PM',
    lat: 15.1432,
    lng: 76.9245
  },
  {
    id: 'bly-2',
    name: 'CSC Digital Kendra Cowl Bazaar',
    city: 'Bellary',
    district: 'Bellary',
    type: 'Common Service Center (CSC)',
    address: 'Royal Road, Near Railway Overbridge, Cowl Bazaar, Ballari, Karnataka - 583102',
    contact: '+91 94809 32155',
    operational: '9:30 AM – 6:30 PM',
    lat: 15.1325,
    lng: 76.9312
  },

  // --- GULBARGA ---
  {
    id: 'gul-1',
    name: 'Kalaburagi One Help Center',
    city: 'Gulbarga',
    district: 'Kalaburagi',
    type: 'Karnataka One',
    address: 'NGO Colony, Near High Court Bench Complex, Kalaburagi, Karnataka - 585102',
    contact: '+91 8472-243221',
    operational: '9:00 AM – 6:30 PM',
    lat: 17.3412,
    lng: 76.8452
  },
  {
    id: 'gul-2',
    name: 'Minority Welfare District Center',
    city: 'Gulbarga',
    district: 'Kalaburagi',
    type: 'Government Scholarship Facilitation Center',
    address: 'Zilla Panchayat Building, Second Floor, Station Road, Kalaburagi, Karnataka - 585101',
    contact: '+91 8472-263012',
    operational: '10:00 AM – 5:30 PM',
    lat: 17.3250,
    lng: 76.8310
  },

  // --- HUBLI ---
  {
    id: 'hub-1',
    name: 'Hubli One Central Desk',
    city: 'Hubli',
    district: 'Dharwad',
    type: 'Karnataka One',
    address: 'Commercial Plaza, Gokul Road, Hubballi, Karnataka - 580030',
    contact: '+91 836-2331551',
    operational: '9:00 AM – 8:00 PM (Daily)',
    lat: 15.3672,
    lng: 75.1012
  },
  {
    id: 'hub-2',
    name: 'Dharwad One Main Center',
    city: 'Hubli',
    district: 'Dharwad',
    type: 'Karnataka One',
    address: 'Jubilee Circle, Near District Court Compound, Dharwad, Karnataka - 580001',
    contact: '+91 836-2441023',
    operational: '9:00 AM – 6:30 PM',
    lat: 15.4595,
    lng: 75.0084
  },

  // --- DAVANGERE ---
  {
    id: 'dav-1',
    name: 'Davanagere One Digital Facilitation Hub',
    city: 'Davangere',
    district: 'Davangere',
    type: 'Karnataka One',
    address: 'MCC B Block, Opposite Bapuji Hospital Road, Davanagere, Karnataka - 577004',
    contact: '+91 8192-225412',
    operational: '9:00 AM – 7:00 PM',
    lat: 14.4691,
    lng: 75.9230
  },

  // --- TUMKUR ---
  {
    id: 'tum-1',
    name: 'Tumakuru One Helpdesk Sira Road',
    city: 'Tumkur',
    district: 'Tumakuru',
    type: 'Karnataka One',
    address: 'S Siddaganga Layout, Sira Road, Near Government PUC College, Tumakuru, Karnataka - 572106',
    contact: '+91 816-2287102',
    operational: '9:00 AM – 6:30 PM',
    lat: 13.3444,
    lng: 77.1122
  },

  // --- BIDAR ---
  {
    id: 'bid-1',
    name: 'Bidar One e-Seva Center',
    city: 'Bidar',
    district: 'Bidar',
    type: 'Karnataka One',
    address: 'Fort Road, Opp Gurudwara Nanak Jhira Compound, Bidar, Karnataka - 585401',
    contact: '+91 8482-224151',
    operational: '9:00 AM – 6:00 PM',
    lat: 17.9152,
    lng: 77.5250
  },

  // --- DELHI ---
  {
    id: 'del-1',
    name: 'National Scholarship Support Center (NSP)',
    city: 'Delhi',
    district: 'New Delhi',
    type: 'NSP Support Center',
    address: 'Ministry of Electronics & IT Building, CGO Complex, Pragati Maidan, New Delhi - 110003',
    contact: '+91 11-24364706',
    operational: '10:00 AM – 5:30 PM (Mon-Fri)',
    lat: 28.5922,
    lng: 77.2435
  },
  {
    id: 'del-2',
    name: 'Delhi State Scholarship Desk',
    city: 'Delhi',
    district: 'Delhi',
    type: 'Government Scholarship Facilitation Center',
    address: 'Department of Welfare of SC/ST, B-Block, Vikash Bhawan, I.P. Estate, New Delhi - 110002',
    contact: '+91 11-23379512',
    operational: '10:00 AM – 5:00 PM',
    lat: 28.6304,
    lng: 77.2486
  },

  // --- MUMBAI ---
  {
    id: 'mum-1',
    name: 'MahaDBT Scholarship Helpdesk',
    city: 'Mumbai',
    district: 'Mumbai',
    type: 'Government Scholarship Facilitation Center',
    address: 'Directorate of Higher Education Regional Office, Elphinstone Complex, Fort, Mumbai - 400001',
    contact: '+91 22-22014612',
    operational: '10:00 AM – 5:30 PM (Mon-Sat)',
    lat: 18.9415,
    lng: 72.8291
  },
  {
    id: 'mum-2',
    name: 'CSC Digital Hub Mumbai Suburban',
    city: 'Mumbai',
    district: 'Mumbai',
    type: 'Common Service Center (CSC)',
    address: 'Business Area, BKC Road Block G, Bandra East, Mumbai, Maharashtra - 400051',
    contact: '+91 98921 44331',
    operational: '9:30 AM – 6:30 PM',
    lat: 19.0600,
    lng: 72.8600
  },

  // --- CHENNAI ---
  {
    id: 'che-1',
    name: 'Tamil Nadu Scholarship Nodal Desk',
    city: 'Chennai',
    district: 'Chennai',
    type: 'Government Scholarship Facilitation Center',
    address: 'Directorate of Backward Classes Welfare, Ezhilagam Annex, Chepauk, Chennai, Tamil Nadu - 600005',
    contact: '+91 44-28591542',
    operational: '10:00 AM – 5:45 PM',
    lat: 13.0645,
    lng: 80.2811
  },

  // --- HYDERABAD ---
  {
    id: 'hyd-1',
    name: 'Adarsha Scholar Facilitation Hub',
    city: 'Hyderabad',
    district: 'Hyderabad',
    type: 'Government Scholarship Facilitation Center',
    address: 'DSS Bhavan, Opp Nizam College, Masab Tank, Hyderabad, Telangana - 500028',
    contact: '+91 40-23391024',
    operational: '10:00 AM – 5:30 PM',
    lat: 17.4010,
    lng: 78.4520
  },

  // --- PUNE ---
  {
    id: 'pun-1',
    name: 'Aaple Sarkar Seva Center Pune',
    city: 'Pune',
    district: 'Pune',
    type: 'Common Service Center (CSC)',
    address: 'Viman Nagar Main Chowk, Near Phoenix Marketcity, Pune, Maharashtra - 411014',
    contact: '+91 98501 22104',
    operational: '9:30 AM – 6:30 PM',
    lat: 18.5670,
    lng: 73.9130
  },

  // --- KOLKATA ---
  {
    id: 'kol-1',
    name: 'West Bengal Aikyashree Helpdesk',
    city: 'Kolkata',
    district: 'Kolkata',
    type: 'Government Scholarship Facilitation Center',
    address: 'MDF Bhawan, DD-27/E, Sector-I, Salt Lake, Kolkata, West Bengal - 700064',
    contact: '+1800-120-2130',
    operational: '10:00 AM – 5:30 PM (Mon-Fri)',
    lat: 22.5852,
    lng: 88.4215
  }
];

const calculateHaversineDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371; // earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const getOperationalStatus = (operationalStr: string): { status: 'Open Now' | 'Closed'; color: string } => {
  try {
    const currentHour = new Date().getHours();
    let startHour = 9;
    let endHour = 18;

    if (operationalStr.includes("8:00 AM")) startHour = 8;
    if (operationalStr.includes("9:30 AM")) startHour = 9.5;
    if (operationalStr.includes("10:00 AM")) startHour = 10;
    
    if (operationalStr.includes("5:00 PM")) endHour = 17;
    if (operationalStr.includes("5:30 PM")) endHour = 17.5;
    if (operationalStr.includes("5:45 PM")) endHour = 17.75;
    if (operationalStr.includes("6:00 PM")) endHour = 18;
    if (operationalStr.includes("6:30 PM")) endHour = 18.5;
    if (operationalStr.includes("7:00 PM")) endHour = 19;
    if (operationalStr.includes("8:00 PM")) endHour = 20;

    const currentHourDecimal = currentHour + new Date().getMinutes() / 60;
    const isOpen = currentHourDecimal >= startHour && currentHourDecimal < endHour;

    return isOpen 
      ? { status: 'Open Now', color: 'bg-emerald-50 text-emerald-700 border border-emerald-200' }
      : { status: 'Closed', color: 'bg-gray-100 text-gray-500 border border-gray-200' };
  } catch (e) {
    return { status: 'Open Now', color: 'bg-emerald-50 text-emerald-700 border border-emerald-200' };
  }
};

const OfflineCenters = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('All');

  // Location / Coordinates State
  const [benchmarkCoords, setBenchmarkCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [benchmarkName, setBenchmarkName] = useState<string>('Detecting best center coordinates...');
  const [usingGPS, setUsingGPS] = useState<boolean>(false);
  const [detectingGps, setDetectingGps] = useState<boolean>(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  // Initialize from user profile or default Bangalore
  useEffect(() => {
    const profileDistrict = user?.profile?.personal?.district || '';
    const normalized = profileDistrict.toLowerCase().trim();

    if (normalized && CITY_COORDS[normalized]) {
      setBenchmarkCoords(CITY_COORDS[normalized]);
      setBenchmarkName(`Profile District (${profileDistrict})`);
    } else if (normalized) {
      const foundKey = Object.keys(CITY_COORDS).find(k => normalized.includes(k) || k.includes(normalized));
      if (foundKey) {
        setBenchmarkCoords(CITY_COORDS[foundKey]);
        setBenchmarkName(`Profile District (${profileDistrict})`);
      } else {
        setBenchmarkCoords(CITY_COORDS['bangalore']);
        setBenchmarkName(`Profile District (${profileDistrict} - default Bangalore used)`);
      }
    } else {
      setBenchmarkCoords(CITY_COORDS['bangalore']);
      setBenchmarkName('Default Location (Bangalore Centered)');
    }

    // Try detecting accurate browser GPS automatically on load
    autoTrackGPS();
  }, [user]);

  const autoTrackGPS = () => {
    if (navigator.geolocation) {
      setDetectingGps(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setBenchmarkCoords({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setUsingGPS(true);
          setBenchmarkName("Your Current Location (GPS)");
          setDetectingGps(false);
          setGpsError(null);
        },
        (error) => {
          console.warn("Could not retrieve precise location, falling back to profile coordinates.", error);
          setDetectingGps(false);
          // Keep the existing profile district or default setup
        },
        { enableHighAccuracy: true, timeout: 6000 }
      );
    }
  };

  const triggerManualGPS = () => {
    if (!navigator.geolocation) {
      setGpsError("Geolocation is not supported by your browser.");
      return;
    }
    setDetectingGps(true);
    setGpsError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setBenchmarkCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setUsingGPS(true);
        setBenchmarkName("Your Current Location (GPS)");
        setDetectingGps(false);
      },
      (error) => {
        console.error("GPS manual retrieval error:", error);
        setGpsError("Location access denied or unavailable. Falling back to profile context.");
        setDetectingGps(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const calculateDistanceInfo = (item: HelpCenter) => {
    if (!benchmarkCoords) return { val: 99999, str: 'Computing...' };
    const dist = calculateHaversineDistance(benchmarkCoords.lat, benchmarkCoords.lng, item.lat, item.lng);
    return {
      val: dist,
      str: dist > 1500 
        ? `${Math.round(dist).toLocaleString('en-IN')} km away`
        : `${dist.toFixed(1)} km away`
    };
  };

  // 1. Process distances, sorting nearest first
  const processedCenters = ALL_CENTERS.map(c => {
    const distInfo = calculateDistanceInfo(c);
    return {
      ...c,
      distanceValue: distInfo.val,
      distanceStr: distInfo.str
    };
  }).sort((a, b) => a.distanceValue - b.distanceValue);

  // 2. Filter list by search terms & types
  const filtered = processedCenters.filter(c => {
    const matchSearch = 
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      c.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.district.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.address.toLowerCase().includes(searchTerm.toLowerCase());

    const matchType = 
      selectedType === 'All' || 
      c.type.toLowerCase().includes(selectedType.toLowerCase());

    return matchSearch && matchType;
  });

  const uniqueCenterTypes = ['All', 'Karnataka One', 'Nadakacheri', 'Common Service Center', 'Facilitation Center'];

  const handleGetDirections = (center: HelpCenter) => {
    // Open Google Maps navigation path from user current location to target coordinate
    const url = `https://www.google.com/maps/dir/?api=1&destination=${center.lat},${center.lng}&destination_place_id=${encodeURIComponent(center.name)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleContactOffice = (contact: string) => {
    window.open(`tel:${contact.replace(/\s+/g, '')}`);
  };

  return (
    <div className="space-y-8" id="offline-centers-root">
      {/* Header Banner */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between" id="offline-header">
        <div>
          <h1 className="font-display text-4xl font-extrabold text-gray-900 tracking-tight">
            Offline Help Centers
          </h1>
          <p className="mt-1 text-sm font-medium text-gray-500">
            Find and navigate to the nearest physical facilitation desks, Karnataka One, or Common Service Centers (CSCs) for verification.
          </p>
        </div>

        {/* Location Controller */}
        <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-white border border-purple-100 p-3 shadow-sm shrink-0">
          <div className="flex items-center gap-2">
            <span className={cn("inline-block h-2 w-2 rounded-full", usingGPS ? "bg-emerald-500 animate-ping" : "bg-purple-400")} />
            <div className="text-xs">
              <p className="font-mono text-gray-400 uppercase tracking-wider text-[10px]">Reference Location</p>
              <p className="font-bold text-gray-900 truncate max-w-[210px]">{benchmarkName}</p>
            </div>
          </div>
          <button
            onClick={triggerManualGPS}
            disabled={detectingGps}
            className={cn(
              "flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all border shadow-sm",
              usingGPS 
                ? "bg-slate-50 text-slate-700 border-slate-200"
                : "bg-brand-primary text-white border-brand-primary hover:bg-brand-secondary active:scale-95"
            )}
          >
            <Compass size={14} className={cn(detectingGps && "animate-spin")} />
            {detectingGps ? "Acquiring GPS..." : usingGPS ? "GPS Active ✓" : "Detect GPS Location"}
          </button>
        </div>
      </div>

      {gpsError && (
        <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-800 text-xs font-semibold">
          <AlertCircle size={16} className="text-amber-500 shrink-0" />
          <p>{gpsError}</p>
        </div>
      )}

      {/* Filters Hub */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-gray-100 pb-5" id="offline-filters">
        <div className="flex flex-wrap gap-1.5 shrink-0">
          {uniqueCenterTypes.map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={cn(
                "rounded-xl px-4 py-2 text-xs font-semibold tracking-wide transition-all",
                (type === 'All' && selectedType === 'All') || (type !== 'All' && selectedType.toLowerCase().includes(type.toLowerCase()))
                  ? "bg-brand-primary text-white shadow-md shadow-purple-50"
                  : "bg-white text-gray-500 border border-gray-100 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              {type === 'All' ? 'All Formats' : type}
            </button>
          ))}
        </div>

        {/* Search Field */}
        <div className="relative w-full md:max-w-xs">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search city, district, word..."
            className="w-full rounded-2xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-xs font-medium text-gray-900 outline-none focus:border-brand-primary transition-all shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Centers Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2" id="offline-grid">
        {filtered.map((center, i) => {
          const isAbsoluteNearest = i === 0 && !searchTerm;
          const statusInfo = getOperationalStatus(center.operational);

          return (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.05, 0.4) }}
              key={center.id}
              className={cn(
                "premium-card flex flex-col justify-between border relative overflow-hidden transition-all hover:shadow-md",
                isAbsoluteNearest 
                  ? "border-purple-300 ring-2 ring-purple-50 bg-[#FDFCFF]" 
                  : "border-gray-100 bg-white"
              )}
              id={`center-card-${center.id}`}
            >
              {isAbsoluteNearest && (
                <div className="absolute top-0 right-0 rounded-bl-xl bg-brand-primary px-3.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white shadow-sm flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                  Nearest to you
                </div>
              )}

              <div className="space-y-5">
                {/* Visual Metadata row */}
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-50 text-brand-primary border border-purple-100/50">
                    <MapPin size={22} />
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className={cn("rounded-lg px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide", statusInfo.color)}>
                      {statusInfo.status}
                    </span>
                    <span className="rounded-lg bg-purple-50 border border-purple-100/50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-secondary">
                      {center.distanceStr}
                    </span>
                  </div>
                </div>

                {/* Primary Information */}
                <div>
                  <h3 className="text-xl font-bold text-gray-900 leading-snug tracking-tight">
                    {center.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="inline-block rounded-md bg-purple-500/10 px-2 py-0.5 text-[10px] font-bold uppercase text-brand-primary">
                      {center.type}
                    </span>
                    <span className="text-xs font-semibold text-gray-400 font-mono tracking-wider uppercase">
                      {center.city}, {center.district}
                    </span>
                  </div>
                </div>

                {/* Extended Attributes */}
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-start gap-2.5 text-gray-600">
                    <Navigation className="mt-1 shrink-0 text-purple-400" size={15} />
                    <p className="text-xs font-semibold leading-relaxed text-gray-500">{center.address}</p>
                  </div>
                  <div className="flex items-center gap-2.5 text-gray-600">
                    <Phone className="shrink-0 text-purple-400" size={15} />
                    <p className="text-xs font-mono font-medium text-gray-500">{center.contact}</p>
                  </div>
                  <div className="flex items-center gap-2.5 text-gray-600">
                    <Clock className="shrink-0 text-purple-400" size={15} />
                    <p className="text-xs font-semibold text-gray-500">{center.operational}</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 flex gap-3 border-t border-gray-50 pt-5">
                <button 
                  onClick={() => handleContactOffice(center.contact)}
                  className="flex-1 rounded-xl bg-gray-50 py-2.5 text-xs font-bold text-gray-700 hover:bg-gray-100 transition-colors border border-gray-100"
                >
                  Contact Office
                </button>
                <button 
                  onClick={() => handleGetDirections(center)}
                  className="flex-1 premium-gradient text-white rounded-xl py-2.5 text-xs font-bold shadow-sm hover:opacity-90 active:scale-95 transition-all"
                >
                  Get Directions
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Empty Search Results */}
      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-purple-100 p-16 text-center text-gray-400 bg-white" id="offline-empty-results">
          <Search className="mx-auto mb-4 text-purple-200" size={48} />
          <p className="text-lg font-bold text-gray-900">No matching centers found</p>
          <p className="mt-1 text-sm text-gray-500 max-w-md mx-auto">
            We couldn't find any centers matching "{searchTerm}" or type filter in our directory. Make sure to try search keys like "Raichur", "Hubli", "CSC", or "Karnataka One".
          </p>
          <button
            onClick={() => { setSearchTerm(''); setSelectedType('All'); }}
            className="mt-5 rounded-xl border border-purple-100 bg-white px-4 py-2 text-xs font-bold text-brand-primary hover:bg-purple-50"
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* Informative Tip */}
      <div className="flex items-start gap-4 rounded-2xl bg-blue-50/70 border border-blue-100/50 p-6 text-blue-900" id="offline-knowledge">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm border border-blue-100/50">
          <GraduationCap size={20} />
        </div>
        <div>
          <h4 className="font-bold text-sm text-gray-900">Physical Verification Guide</h4>
          <p className="text-xs leading-relaxed text-gray-500 mt-0.5">
            Students applying for state and central corporate awards are encouraged to register their original Income, Caste, and Academic credentials at these verified centers. Bring original hardcopies, copy of submitted online request, and digital application number.
          </p>
        </div>
      </div>
    </div>
  );
};

export default OfflineCenters;
