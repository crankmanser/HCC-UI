import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Settings, 
  LogOut, 
  LayoutDashboard, 
  Package, 
  Droplet, 
  ThermometerSun, 
  Wrench, 
  Cpu, 
  LineChart, 
  ChevronDown,
  MonitorSmartphone
} from 'lucide-react';

// --- UTILITIES ---
// Haptic Feedback Engine
const triggerHaptic = (duration = 50) => {
  if (typeof navigator !== 'undefined' && navigator.vibrate) {
    navigator.vibrate(duration);
  }
};

// LCARS Color Palette
const COLORS = {
  bg: '#000000',
  orange: '#ff9900',
  blue: '#99ccff',
  red: '#cc6666',
  yellow: '#ffff66',
  purple: '#cc99cc',
  panel: '#111111'
};

// --- REUSABLE LCARS COMPONENTS ---
const LcarsButton = ({ label, icon: Icon, color, onClick, active, className = "" }) => {
  return (
    <button
      onClick={() => {
        triggerHaptic();
        onClick();
      }}
      className={`
        flex items-center justify-between w-full px-4 py-2 mb-2
        rounded-l-full rounded-r-none transition-all duration-75
        hover:opacity-85 active:brightness-150 active:scale-[0.98]
        ${active ? 'opacity-100 brightness-110 pl-6' : 'opacity-90'}
        ${className}
      `}
      style={{ backgroundColor: color, color: '#000' }}
    >
      <span className="font-bold tracking-widest uppercase">{label}</span>
      {Icon && <Icon size={20} className="ml-2" />}
    </button>
  );
};

// --- MODULE PLACEHOLDERS (Phases 2-12) ---
const FinancialHub = () => <Placeholder title="Financial Hub" color={COLORS.orange} />;
const Inventory = () => <Placeholder title="Inventory Management" color={COLORS.purple} />;
const Telemetry = () => <Placeholder title="Growing Telemetry" color={COLORS.blue} />;
const Nutrient = () => <Placeholder title="Nutrient Dosing" color={COLORS.blue} />;
const Maintenance = () => <Placeholder title="Preventive Maintenance" color={COLORS.yellow} />;
const Diagnostics = () => <Placeholder title="iFAS Swarm Diagnostics" color={COLORS.red} />;
const Simulation = () => <Placeholder title="Simulation Engine" color={COLORS.red} />;

const Placeholder = ({ title, color }) => (
  <div className="h-full w-full flex flex-col items-center justify-center border-2 rounded-xl p-8" style={{ borderColor: color, color: color }}>
    <Activity size={64} className="mb-4 opacity-50 animate-pulse" />
    <h2 className="text-3xl font-bold tracking-widest uppercase text-center">{title}</h2>
    <p className="mt-4 text-sm opacity-70">Module pending generation in subsequent phase.</p>
  </div>
);

// --- MAIN APPLICATION ENTRY ---
export default function App() {
  // State Management
  const [user, setUser] = useState(null); // { username, role }
  const [activeModule, setActiveModule] = useState('telemetry');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [deviceScale, setDeviceScale] = useState('scale-generic');
  const [stardate, setStardate] = useState('');

  // Inject Google Font for Canvas Preview and handle Stardate Timer
  useEffect(() => {
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Antonio:wght@400;700&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);

    // Stardate formatter: YYYYMM.DDHHMM
    const updateStardate = () => {
      const now = new Date();
      const yyyy = now.getFullYear();
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const dd = String(now.getDate()).padStart(2, '0');
      const hh = String(now.getHours()).padStart(2, '0');
      const mins = String(now.getMinutes()).padStart(2, '0');
      setStardate(`${yyyy}${mm}.${dd}${hh}${mins}`);
    };
    
    updateStardate(); // Initial call
    const interval = setInterval(updateStardate, 60000); // Update every minute

    return () => {
      document.head.removeChild(link);
      clearInterval(interval);
    };
  }, []);

  // --- LOGIN COMPONENT ---
  const LoginScreen = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleLogin = (e) => {
      e.preventDefault();
      triggerHaptic(100); 
      
      // Mock Authentication Logic
      if (username === 'admin' && password === 'admin') {
        setUser({ username, role: 'admin' });
      } else if (username === 'operator' && password === '1234') {
        setUser({ username, role: 'operator' });
        setActiveModule('telemetry');
      } else {
        setError('UNAUTHORIZED ACCESS. VERIFY CREDENTIALS.');
        triggerHaptic([50, 50, 50]); 
      }
    };

    return (
      <div className="h-full w-full flex items-center justify-center p-8">
        <div className="w-full max-w-md border-4 rounded-3xl p-8 flex flex-col gap-6" style={{ borderColor: COLORS.blue, backgroundColor: COLORS.panel }}>
          <div className="flex items-center justify-between border-b-4 pb-4" style={{ borderColor: COLORS.orange }}>
            <h1 className="text-3xl font-bold tracking-widest uppercase" style={{ color: COLORS.orange }}>HCC Gateway</h1>
            <Activity style={{ color: COLORS.blue }} />
          </div>

          {error && (
            <div className="bg-red-900 text-white p-2 text-center text-sm font-bold tracking-widest uppercase animate-pulse">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div className="flex flex-col">
              <label className="text-xs font-bold tracking-widest uppercase mb-1" style={{ color: COLORS.blue }}>Operator ID</label>
              <input 
                type="text" 
                className="bg-black border-2 text-white p-3 font-bold tracking-widest focus:outline-none"
                style={{ borderColor: COLORS.blue }}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            
            <div className="flex flex-col">
              <label className="text-xs font-bold tracking-widest uppercase mb-1" style={{ color: COLORS.blue }}>Passcode</label>
              <input 
                type="password" 
                className="bg-black border-2 text-white p-3 font-bold tracking-widest focus:outline-none"
                style={{ borderColor: COLORS.blue }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button 
              type="submit"
              className="mt-4 p-4 rounded-full font-bold tracking-widest uppercase text-black hover:opacity-80 active:brightness-150 transition-all"
              style={{ backgroundColor: COLORS.orange }}
            >
              Authenticate
            </button>
          </form>

          <div className="text-xs opacity-50 text-center mt-4">
            Hint: admin/admin OR operator/1234
          </div>
        </div>
      </div>
    );
  };

  // --- DROPDOWN SETTINGS MENU ---
  const SettingsDropdown = () => {
    if (!settingsOpen) return null;

    return (
      <div className="absolute top-16 right-4 w-72 border-2 z-50 shadow-2xl rounded-bl-3xl" style={{ backgroundColor: COLORS.panel, borderColor: COLORS.purple }}>
        <div className="p-4 flex flex-col gap-2">
          <h3 className="text-xs font-bold tracking-widest uppercase mb-2 border-b pb-1" style={{ color: COLORS.purple, borderColor: COLORS.purple }}>
            Display Calibration
          </h3>
          
          <div className="flex flex-col gap-1 mb-4">
            {[
              { id: 'scale-phone', label: 'Galaxy S25 Ultra (Compact)' },
              { id: 'scale-generic', label: 'Tab S9 (Standard)' },
              { id: 'scale-large', label: 'Tab S8 Ultra (Expanded)' }
            ].map(device => (
              <button 
                key={device.id}
                onClick={() => { triggerHaptic(); setDeviceScale(device.id); setSettingsOpen(false); }}
                className={`text-left p-2 text-sm font-bold uppercase transition-colors ${deviceScale === device.id ? 'bg-purple-900 text-white' : 'text-gray-400 hover:bg-gray-800'}`}
              >
                {device.label}
              </button>
            ))}
          </div>

          {user && (
            <>
              <h3 className="text-xs font-bold tracking-widest uppercase mb-2 border-b pb-1" style={{ color: COLORS.red, borderColor: COLORS.red }}>
                Session
              </h3>
              <button 
                onClick={() => { triggerHaptic(); setUser(null); setSettingsOpen(false); }}
                className="flex items-center gap-2 p-2 text-sm font-bold uppercase text-red-400 hover:bg-red-900 hover:text-white transition-colors"
              >
                <LogOut size={16} /> Disconnect
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  // --- MODULE ROUTER ---
  const renderModule = () => {
    switch(activeModule) {
      case 'financial': return <FinancialHub />;
      case 'inventory': return <Inventory />;
      case 'telemetry': return <Telemetry />;
      case 'nutrient': return <Nutrient />;
      case 'maintenance': return <Maintenance />;
      case 'diagnostics': return <Diagnostics />;
      case 'simulation': return <Simulation />;
      default: return <Telemetry />;
    }
  };

  // --- DYNAMIC SCALING CLASS ---
  const getScaleClass = () => {
    switch(deviceScale) {
      case 'scale-phone': return 'text-xs';
      case 'scale-large': return 'text-lg';
      default: return 'text-sm';
    }
  };

  return (
    <div 
      className={`h-screen w-screen overflow-hidden flex flex-col p-2 gap-2 select-none ${getScaleClass()}`}
      style={{ backgroundColor: COLORS.bg, color: 'white', fontFamily: "'Antonio', sans-serif" }}
    >
      <SettingsDropdown />

      {/* ================= ROW 1: TOP BAR ================= */}
      <div className="flex w-full h-12 md:h-14 gap-2">
        
        {/* Top-Left Elbow (Horizontal Segment) */}
        {/* Notice the rounded-tl-[3rem] for the outer sweep, and default sharp corner for the inner right */}
        <div 
          className="w-1/5 max-w-[220px] min-w-[160px] h-full rounded-tl-[3rem] flex items-end justify-end p-2"
          style={{ backgroundColor: COLORS.orange }}
        >
          <span className="text-black font-bold tracking-widest uppercase text-xs">
            {user ? `USER: ${user.username}` : '01-NODE'}
          </span>
        </div>

        {/* Main Header Segment */}
        {/* Sharp inner corner on the left, to perfectly frame the gap */}
        <div className="flex-1 h-full flex items-center justify-between px-6" style={{ backgroundColor: COLORS.orange }}>
          <h1 className="text-black font-bold tracking-widest uppercase text-xl md:text-2xl lg:text-3xl">
            Hydrafarm Command Centre
          </h1>
          <div className="text-black font-bold tracking-widest flex items-center gap-4">
            <span className="hidden md:inline-block">STARDATE {stardate}</span>
            <div className="h-3 w-8 bg-black rounded-full animate-pulse"></div>
          </div>
        </div>

        {/* Top-Right Inline Semicircle (Hidden Settings) */}
        <button 
          onClick={() => { triggerHaptic(); setSettingsOpen(!settingsOpen); }}
          className="w-16 h-full rounded-l-full transition-all focus:outline-none cursor-default active:brightness-150"
          style={{ backgroundColor: COLORS.purple }}
          title=""
        />

      </div>

      {/* ================= ROW 2: MAIN WORKSPACE ================= */}
      <div className="flex w-full flex-1 gap-2 overflow-hidden">
        
        {/* Left Navigation Column */}
        <div className="w-1/5 max-w-[220px] min-w-[160px] h-full flex flex-col gap-2">
          
          {/* Navigation Area */}
          <div className="flex-1 flex flex-col pt-2 overflow-y-auto hide-scrollbar">
            {user && (
              <>
                <LcarsButton label="Telemetry" icon={LayoutDashboard} color={COLORS.blue} active={activeModule === 'telemetry'} onClick={() => setActiveModule('telemetry')} className="py-3 text-base md:text-lg" />
                <LcarsButton label="Nutrient" icon={Droplet} color={COLORS.blue} active={activeModule === 'nutrient'} onClick={() => setActiveModule('nutrient')} className="py-3 text-base md:text-lg" />
                <LcarsButton label="Inventory" icon={Package} color={COLORS.purple} active={activeModule === 'inventory'} onClick={() => setActiveModule('inventory')} className="py-3 text-base md:text-lg" />
                <LcarsButton label="PM Wizard" icon={Wrench} color={COLORS.yellow} active={activeModule === 'maintenance'} onClick={() => setActiveModule('maintenance')} className="py-3 text-base md:text-lg" />
                
                {/* ADMIN ONLY MODULES */}
                {user.role === 'admin' && (
                  <div className="mt-8 border-t-2 pt-4" style={{ borderColor: COLORS.panel }}>
                    <div className="text-xs mb-2 text-right pr-4 uppercase tracking-widest font-bold" style={{ color: COLORS.red }}>Admin / Override</div>
                    <LcarsButton label="Financial" icon={LineChart} color={COLORS.orange} active={activeModule === 'financial'} onClick={() => setActiveModule('financial')} className="py-3 text-base md:text-lg" />
                    <LcarsButton label="Swarm Diag" icon={Cpu} color={COLORS.red} active={activeModule === 'diagnostics'} onClick={() => setActiveModule('diagnostics')} className="py-3 text-base md:text-lg" />
                    <LcarsButton label="Simulation" icon={ThermometerSun} color={COLORS.red} active={activeModule === 'simulation'} onClick={() => setActiveModule('simulation')} className="py-3 text-base md:text-lg" />
                  </div>
                )}
              </>
            )}
          </div>

          {/* Bottom Left Elbow */}
          <div 
            className="h-12 md:h-14 w-full rounded-bl-[3rem] flex items-start justify-end p-2 mt-auto" 
            style={{ backgroundColor: COLORS.orange }}
          >
            <span className="text-black font-bold tracking-widest uppercase text-xs">STARDATE: {stardate}</span>
          </div>

        </div>

        {/* Right Module Canvas / Data Frame */}
        <div className="flex-1 h-full overflow-hidden relative" style={{ backgroundColor: COLORS.panel }}>
          {user ? renderModule() : <LoginScreen />}
        </div>

      </div>
      
      {/* Global styles for hide-scrollbar */}
      <style dangerouslySetInnerHTML={{__html: `
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </div>
  );
}