import { useState, useEffect } from 'react';
import './App.css';

// Mock initial data
const generateFloors = () => {
  const types = ['compact', 'large', 'motorcycle'];
  const floors = [];
  for (let f = 1; f <= 3; f++) {
    const spots = [];
    for (let s = 1; s <= 8; s++) {
      spots.push({
        id: `${f}${String.fromCharCode(64 + s)}`, // 1A, 1B...
        type: types[(s - 1) % 3], // Distribute types
        occupied: false,
        vehicleNumber: null,
        ticketId: null
      });
    }
    floors.push({ id: f, name: `Level ${f}`, spots });
  }
  return floors;
};

const PRICING = {
  compact: 5,
  large: 8,
  motorcycle: 3
};

function App() {
  const [floors, setFloors] = useState(generateFloors());
  const [tickets, setTickets] = useState({});
  
  // Forms state
  const [parkVehicleNum, setParkVehicleNum] = useState('');
  const [parkType, setParkType] = useState('compact');
  
  const [removeTicketId, setRemoveTicketId] = useState('');
  
  // Toast notifications
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handlePark = (e) => {
    e.preventDefault();
    if (!parkVehicleNum) {
      showToast('Please enter a vehicle number', 'error');
      return;
    }

    // Find available spot
    let assignedSpot = null;
    let assignedFloor = null;

    const newFloors = [...floors];
    for (let f of newFloors) {
      const spot = f.spots.find(s => !s.occupied && s.type === parkType);
      if (spot) {
        assignedSpot = spot;
        assignedFloor = f;
        break;
      }
    }

    if (!assignedSpot) {
      showToast(`No available spots for ${parkType}`, 'error');
      return;
    }

    // Generate ticket
    const ticketId = `TKT-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    const entryTime = Date.now();

    assignedSpot.occupied = true;
    assignedSpot.vehicleNumber = parkVehicleNum;
    assignedSpot.ticketId = ticketId;

    setFloors(newFloors);
    setTickets({
      ...tickets,
      [ticketId]: {
        id: ticketId,
        vehicleNumber: parkVehicleNum,
        type: parkType,
        floorId: assignedFloor.id,
        spotId: assignedSpot.id,
        entryTime
      }
    });

    showToast(`Parked at ${assignedFloor.name}, Spot ${assignedSpot.id}. Ticket: ${ticketId}`);
    setParkVehicleNum('');
  };

  const handleRemove = (e) => {
    e.preventDefault();
    if (!removeTicketId) return;

    const ticket = tickets[removeTicketId];
    if (!ticket) {
      showToast('Invalid Ticket ID', 'error');
      return;
    }

    // Calculate fee (for demo: 1 real second = 1 hour)
    const hoursElapsed = Math.max(1, Math.ceil((Date.now() - ticket.entryTime) / 1000));
    const fee = hoursElapsed * PRICING[ticket.type];

    // Free the spot
    const newFloors = floors.map(f => {
      if (f.id === ticket.floorId) {
        return {
          ...f,
          spots: f.spots.map(s => {
            if (s.id === ticket.spotId) {
              return { ...s, occupied: false, vehicleNumber: null, ticketId: null };
            }
            return s;
          })
        };
      }
      return f;
    });

    setFloors(newFloors);
    
    // Remove ticket
    const newTickets = { ...tickets };
    delete newTickets[removeTicketId];
    setTickets(newTickets);

    showToast(`Vehicle removed. Fee: $${fee}.00 (${hoursElapsed} hrs)`, 'success');
    setRemoveTicketId('');
  };

  // Stats
  const totalSpots = floors.reduce((acc, f) => acc + f.spots.length, 0);
  const occupiedSpots = floors.reduce((acc, f) => acc + f.spots.filter(s => s.occupied).length, 0);
  const availableSpots = totalSpots - occupiedSpots;

  const availableByType = { compact: 0, large: 0, motorcycle: 0 };
  floors.forEach(f => {
    f.spots.forEach(s => {
      if (!s.occupied) availableByType[s.type]++;
    });
  });

  return (
    <div className="app-container">
      <header className="header">
        <div>
          <h1 className="text-gradient" style={{ fontSize: '2.5rem' }}>AutoPark Pro</h1>
          <p className="text-muted" style={{ marginTop: '4px' }}>Intelligent Parking Management System</p>
        </div>
        <div className="flex gap-4">
          <div className="glass-panel" style={{ padding: '12px 24px' }}>
            <span className="text-sm text-muted">Available Space</span>
            <div className="flex items-center gap-2" style={{ marginTop: '4px' }}>
              <span style={{ fontSize: '1.5rem', fontWeight: 700, color: '#10b981' }}>{availableSpots}</span>
              <span className="text-muted">/ {totalSpots}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="main-content">
        {/* Left Sidebar */}
        <div className="flex-col gap-6">
          <div className="glass-panel">
            <h3 className="mb-4">Park Vehicle</h3>
            <form onSubmit={handlePark}>
              <div className="form-group">
                <label className="form-label">Vehicle Number</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. ABC-1234"
                  value={parkVehicleNum}
                  onChange={(e) => setParkVehicleNum(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Vehicle Type</label>
                <select 
                  className="form-select"
                  value={parkType}
                  onChange={(e) => setParkType(e.target.value)}
                >
                  <option value="compact">Compact</option>
                  <option value="large">Large</option>
                  <option value="motorcycle">Motorcycle</option>
                </select>
              </div>
              <button type="submit" className="btn btn-primary w-full">
                Generate Ticket
              </button>
            </form>
          </div>

          <div className="glass-panel">
            <h3 className="mb-4">Remove Vehicle</h3>
            <form onSubmit={handleRemove}>
              <div className="form-group">
                <label className="form-label">Ticket ID</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. TKT-X7Y8Z"
                  value={removeTicketId}
                  onChange={(e) => setRemoveTicketId(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-success w-full">
                Process Checkout
              </button>
            </form>
          </div>

          <div className="glass-panel">
            <h3 className="mb-4">Pricing Rules</h3>
            <div className="flex-col gap-4">
              <div className="flex justify-between items-center pb-2" style={{ borderBottom: '1px solid var(--border-panel)' }}>
                <span className="badge badge-primary">Compact</span>
                <span style={{ fontWeight: 600 }}>${PRICING.compact} / hr</span>
              </div>
              <div className="flex justify-between items-center pb-2" style={{ borderBottom: '1px solid var(--border-panel)' }}>
                <span className="badge badge-warning">Large</span>
                <span style={{ fontWeight: 600 }}>${PRICING.large} / hr</span>
              </div>
              <div className="flex justify-between items-center pb-2" style={{ borderBottom: '1px solid var(--border-panel)' }}>
                <span className="badge badge-success">Motorcycle</span>
                <span style={{ fontWeight: 600 }}>${PRICING.motorcycle} / hr</span>
              </div>
              <p className="text-sm text-muted mt-4">* For demo purposes, 1 second = 1 hour</p>
            </div>
          </div>
        </div>

        {/* Right Content */}
        <div className="flex-col gap-6">
          <div className="grid grid-cols-3 gap-6 mb-6">
            <div className="glass-panel stat-card">
              <div className="stat-icon blue">C</div>
              <div className="stat-info">
                <h4>Compact Free</h4>
                <p>{availableByType.compact}</p>
              </div>
            </div>
            <div className="glass-panel stat-card">
              <div className="stat-icon orange">L</div>
              <div className="stat-info">
                <h4>Large Free</h4>
                <p>{availableByType.large}</p>
              </div>
            </div>
            <div className="glass-panel stat-card">
              <div className="stat-icon green">M</div>
              <div className="stat-info">
                <h4>Moto Free</h4>
                <p>{availableByType.motorcycle}</p>
              </div>
            </div>
          </div>

          <div className="glass-panel">
            <h2 className="mb-6">Live Map</h2>
            <div className="flex-col gap-6">
              {floors.map((floor) => (
                <div key={floor.id} className="floor-section">
                  <div className="floor-header">
                    <h3>{floor.name}</h3>
                    <span className="text-sm text-muted">
                      {floor.spots.filter(s => !s.occupied).length} free
                    </span>
                  </div>
                  <div className="grid grid-cols-4 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {floor.spots.map((spot) => (
                      <div key={spot.id} className={`spot-card ${spot.occupied ? 'occupied' : ''}`}>
                        <div className="flex justify-between w-full items-center">
                          <span className="spot-id">{spot.id}</span>
                          <span className="spot-type">{spot.type.substr(0, 3)}</span>
                        </div>
                        {spot.occupied ? (
                          <div className="text-center mt-4">
                            <div className="spot-vehicle">{spot.vehicleNumber}</div>
                            <div className="text-sm text-muted" style={{ fontSize: '0.7rem' }}>{spot.ticketId}</div>
                          </div>
                        ) : (
                          <div className="text-center mt-4 text-muted" style={{ fontSize: '0.8rem' }}>
                            Available
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {toast && (
        <div className="toast-container">
          <div className={`toast ${toast.type}`}>
            {toast.message}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
