import React, { useState } from 'react';
import { Clock, Users, Phone, Info } from 'lucide-react';

interface LocationInfo {
  id: string;
  name: string;
  category: 'Department' | 'Lab' | 'Library' | 'Cafeteria' | 'Facilities';
  description: string;
  floors: string[];
  hours: string;
  occupancy: string;
  contact: string;
}

export const CampusNavigation: React.FC = () => {
  const [selectedLoc, setSelectedLoc] = useState<LocationInfo | null>(null);
  const [filterCat, setFilterCat] = useState('');

  const locations: LocationInfo[] = [
    {
      id: "loc-cse",
      name: "Computer Science Block",
      category: "Department",
      description: "Houses the Computer Science & IT departments, server rooms, and digital classrooms.",
      floors: ["Ground Floor: Seminar Hall, Office", "1st Floor: Faculty Rooms", "2nd Floor: Lecture Rooms 201-208", "3rd Floor: Computer Labs 1-4"],
      hours: "08:30 AM - 05:30 PM",
      occupancy: "Moderate",
      contact: "Ext. 401 | cse@campus.edu"
    },
    {
      id: "loc-mech",
      name: "Mechanical & Civil Block",
      category: "Department",
      description: "Home of Mechanical, Civil, and Automotive engineering branches, machine shops, and drafting rooms.",
      floors: ["Ground Floor: Workshops & Heavy Machinery", "1st Floor: Thermal Engineering Lab", "2nd Floor: Fluid Mechanics Lab, Faculty Cubicles"],
      hours: "09:00 AM - 05:00 PM",
      occupancy: "Low",
      contact: "Ext. 405 | mech@campus.edu"
    },
    {
      id: "loc-lib",
      name: "Central Library",
      category: "Library",
      description: "A 3-story digital library with over 80,000 text volumes, subscription journals, and collaborative study halls.",
      floors: ["Ground Floor: Reference Section, Help Desk", "1st Floor: E-Library, PC Terminal rooms", "2nd Floor: Quiet Study Cabins, Journals"],
      hours: "08:00 AM - 09:00 PM",
      occupancy: "High",
      contact: "Ext. 500 | library@campus.edu"
    },
    {
      id: "loc-cafe",
      name: "Campus Cafeteria",
      category: "Cafeteria",
      description: "Multicuisine food court serving vegetarian and non-vegetarian snacks, meals, and fresh juices.",
      floors: ["Ground Floor: Food Counters, Dine-in Arena", "1st Floor: Juice Stall, Student Lounge"],
      hours: "07:30 AM - 08:30 PM",
      occupancy: "High (Lunch Rush)",
      contact: "Ext. 310 | cafe@campus.edu"
    },
    {
      id: "loc-robotics",
      name: "Robotics & IoT Research Lab",
      category: "Lab",
      description: "State-of-the-art research facility housing 3D printers, CNC units, and micro-embedded kits.",
      floors: ["Ground Floor: IoT Sensors & Robotics Assembly bay"],
      hours: "08:30 AM - 07:00 PM",
      occupancy: "Moderate",
      contact: "Ext. 420 | robotics@campus.edu"
    },
    {
      id: "loc-parking",
      name: "North Parking Area",
      category: "Facilities",
      description: "Designated multi-level vehicle parking for staff and student cars/two-wheelers.",
      floors: ["Level 1: Faculty Parking", "Level 2 & 3: Student vehicle bays"],
      hours: "24 Hours Open",
      occupancy: "Moderate",
      contact: "Security Gate 2"
    }
  ];

  const filteredLocations = filterCat
    ? locations.filter(loc => loc.category === filterCat)
    : locations;

  const isLocVisible = (id: string) => filteredLocations.some(l => l.id === id);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
          Campus Navigation
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Explore the campus layout. Click on buildings or zones to check floor plans, office locations, and operating hours.
        </p>
      </div>

      {/* Categories */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilterCat('')}
          className={`px-4 py-2 rounded-xl text-xs font-medium transition ${
            filterCat === '' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-750'
          }`}
        >
          All Locations
        </button>
        {['Department', 'Lab', 'Library', 'Cafeteria', 'Facilities'].map(cat => (
          <button
            key={cat}
            onClick={() => setFilterCat(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-medium transition ${
              filterCat === cat ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-750'
            }`}
          >
            {cat}s
          </button>
        ))}
      </div>

      {/* Map Layout Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left/Middle: SVG Blueprint Interactive Map */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative">
          <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            Interactive Blueprint Layout
          </span>

          <div className="w-full flex items-center justify-center p-4">
            {/* SVG Interactive Campus Map */}
            <svg 
              viewBox="0 0 800 500" 
              className="w-full max-w-[650px] aspect-[8/5] text-slate-350"
            >
              {/* Grid Lines for architectural look */}
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#334155" strokeWidth="0.5" opacity="0.3"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" rx="16" />

              {/* Roads / Pathways */}
              <path d="M 50 250 L 750 250" stroke="#334155" strokeWidth="24" strokeLinecap="round" opacity="0.4" />
              <path d="M 400 50 L 400 450" stroke="#334155" strokeWidth="24" strokeLinecap="round" opacity="0.4" />

              {/* Library (loc-lib) */}
              <g 
                className="cursor-pointer group transition-opacity duration-300"
                style={{ opacity: isLocVisible('loc-lib') ? 1 : 0.25 }}
                onClick={() => setSelectedLoc(locations.find(l => l.id === "loc-lib") || null)}
              >
                <rect 
                  x="100" y="80" width="180" height="110" rx="8" 
                  fill={selectedLoc?.id === 'loc-lib' ? '#4f46e5' : '#1e293b'}
                  stroke={selectedLoc?.id === 'loc-lib' ? '#818cf8' : '#334155'}
                  strokeWidth={selectedLoc?.id === 'loc-lib' ? 2 : 1}
                  className="transition-all duration-300"
                />
                <text x="190" y="140" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="bold">Central Library</text>
                <text x="190" y="160" textAnchor="middle" fill="#6366f1" fontSize="10" fontWeight="semibold">Click to inspect</text>
              </g>

              {/* Computer Science (loc-cse) */}
              <g 
                className="cursor-pointer group transition-opacity duration-300"
                style={{ opacity: isLocVisible('loc-cse') ? 1 : 0.25 }}
                onClick={() => setSelectedLoc(locations.find(l => l.id === "loc-cse") || null)}
              >
                <rect 
                  x="500" y="80" width="180" height="110" rx="8" 
                  fill={selectedLoc?.id === 'loc-cse' ? '#4f46e5' : '#1e293b'}
                  stroke={selectedLoc?.id === 'loc-cse' ? '#818cf8' : '#334155'}
                  strokeWidth={selectedLoc?.id === 'loc-cse' ? 2 : 1}
                  className="transition-all duration-300"
                />
                <text x="590" y="140" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="bold">Computer Science Block</text>
                <text x="590" y="160" textAnchor="middle" fill="#6366f1" fontSize="10" fontWeight="semibold">Click to inspect</text>
              </g>

              {/* Mechanical / Civil (loc-mech) */}
              <g 
                className="cursor-pointer group transition-opacity duration-300"
                style={{ opacity: isLocVisible('loc-mech') ? 1 : 0.25 }}
                onClick={() => setSelectedLoc(locations.find(l => l.id === "loc-mech") || null)}
              >
                <rect 
                  x="100" y="300" width="180" height="110" rx="8" 
                  fill={selectedLoc?.id === 'loc-mech' ? '#4f46e5' : '#1e293b'}
                  stroke={selectedLoc?.id === 'loc-mech' ? '#818cf8' : '#334155'}
                  strokeWidth={selectedLoc?.id === 'loc-mech' ? 2 : 1}
                  className="transition-all duration-300"
                />
                <text x="190" y="360" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="bold">Mechanical Block</text>
                <text x="190" y="380" textAnchor="middle" fill="#6366f1" fontSize="10" fontWeight="semibold">Click to inspect</text>
              </g>

              {/* Cafeteria (loc-cafe) */}
              <g 
                className="cursor-pointer group transition-opacity duration-300"
                style={{ opacity: isLocVisible('loc-cafe') ? 1 : 0.25 }}
                onClick={() => setSelectedLoc(locations.find(l => l.id === "loc-cafe") || null)}
              >
                <rect 
                  x="500" y="300" width="180" height="110" rx="8" 
                  fill={selectedLoc?.id === 'loc-cafe' ? '#4f46e5' : '#1e293b'}
                  stroke={selectedLoc?.id === 'loc-cafe' ? '#818cf8' : '#334155'}
                  strokeWidth={selectedLoc?.id === 'loc-cafe' ? 2 : 1}
                  className="transition-all duration-300"
                />
                <text x="590" y="360" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="bold">Campus Cafeteria</text>
                <text x="590" y="380" textAnchor="middle" fill="#6366f1" fontSize="10" fontWeight="semibold">Click to inspect</text>
              </g>

              {/* Robotics Research Lab (loc-robotics) */}
              <g 
                className="cursor-pointer group transition-opacity duration-300"
                style={{ opacity: isLocVisible('loc-robotics') ? 1 : 0.25 }}
                onClick={() => setSelectedLoc(locations.find(l => l.id === "loc-robotics") || null)}
              >
                <rect 
                  x="330" y="220" width="140" height="60" rx="6" 
                  fill={selectedLoc?.id === 'loc-robotics' ? '#4f46e5' : '#1e293b'}
                  stroke={selectedLoc?.id === 'loc-robotics' ? '#818cf8' : '#334155'}
                  strokeWidth={selectedLoc?.id === 'loc-robotics' ? 2 : 1}
                  className="transition-all duration-300"
                />
                <text x="400" y="255" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="bold">Robotics Lab</text>
              </g>

              {/* North Parking (loc-parking) */}
              <g 
                className="cursor-pointer group transition-opacity duration-300"
                style={{ opacity: isLocVisible('loc-parking') ? 1 : 0.25 }}
                onClick={() => setSelectedLoc(locations.find(l => l.id === "loc-parking") || null)}
              >
                <rect 
                  x="330" y="390" width="140" height="60" rx="6" 
                  fill={selectedLoc?.id === 'loc-parking' ? '#4f46e5' : '#1e293b'}
                  stroke={selectedLoc?.id === 'loc-parking' ? '#818cf8' : '#334155'}
                  strokeWidth={selectedLoc?.id === 'loc-parking' ? 2 : 1}
                  className="transition-all duration-300"
                />
                <text x="400" y="425" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="bold">North Parking</text>
              </g>
            </svg>
          </div>
        </div>

        {/* Right Side: Inspector Panel */}
        <div className="bg-slate-800 border border-slate-700/60 p-6 rounded-3xl shadow-md h-fit">
          {selectedLoc ? (
            <div className="space-y-6">
              <div>
                <span className="inline-flex px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 text-[10px] font-semibold uppercase tracking-wider">
                  {selectedLoc.category}
                </span>
                <h3 className="text-xl font-extrabold text-white mt-2">{selectedLoc.name}</h3>
                <p className="text-xs text-slate-400 leading-relaxed mt-2">{selectedLoc.description}</p>
              </div>

              {/* Hours / Occupancy */}
              <div className="grid grid-cols-2 gap-4 border-y border-slate-700/50 py-4 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-slate-450 font-medium">
                    <Clock className="h-4 w-4" /> Timings
                  </div>
                  <span className="text-slate-200 block font-semibold">{selectedLoc.hours}</span>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-slate-450 font-medium">
                    <Users className="h-4 w-4" /> Traffic Status
                  </div>
                  <span className="text-indigo-400 block font-semibold">{selectedLoc.occupancy}</span>
                </div>
              </div>

              {/* Floors detail */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-white uppercase tracking-widest text-slate-450">Floor-by-Floor Directory</h4>
                <div className="space-y-2 bg-slate-900/50 p-4 rounded-2xl">
                  {selectedLoc.floors.map((fl, idx) => (
                    <div key={idx} className="text-xs text-slate-350 flex items-start gap-1">
                      <span className="text-indigo-500 font-bold">•</span>
                      <span>{fl}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Contact Office */}
              <div className="pt-2 text-xs text-slate-450">
                <div className="flex items-center gap-1.5 font-medium"><Phone className="h-3.5 w-3.5" /> Department Office Contact</div>
                <span className="text-slate-300 block pt-1 font-semibold">{selectedLoc.contact}</span>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-slate-500 text-sm flex flex-col items-center justify-center gap-2">
              <Info className="h-8 w-8 text-slate-650" />
              <span>Click on any blue blueprint sector on the map to inspect its directory and timings.</span>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
