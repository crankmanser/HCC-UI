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
  MonitorSmartphone,
  ShieldAlert,
  Users,
  Keyboard,
  Hash,
  AlertTriangle
} from 'lucide-react';

// --- UTILITIES ---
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
  purple: '#cc99cc',
  red: '#cc6666',
  yellow: '#ffff66',
  panel: '#111111',
  green: '#33cc66'
};

// --- NAVIGATION CONFIGURATION (FGAC Matrix applied here) ---
const NAV_STRUCTURE = [
  {
    id: 'overview',
    label: 'OVERVIEW',
    icon: LayoutDashboard,
    color: COLORS.blue,
    roles: ['viewer', 'operator', 'superuser'],
    subSections: []
  },
  {
    id: 'telemetry',
    label: 'TELEMETRY',
    icon: Activity,
    color: COLORS.orange,
    roles: ['viewer', 'operator', 'superuser'],
    subSections: [
      { id: 'live_solution', label: 'LIVE SOLUTION', tabs: ['pH & EC', 'ORP & DO', 'TEMP'] },
      { id: 'climate', label: 'CLIMATE', tabs: ['VPD', 'HUMIDITY', 'CO2'] }
    ]
  },
  {
    id: 'financial',
    label: 'FINANCIAL',
    icon: LineChart,
    color: COLORS.purple, 
    roles: ['operator', 'superuser'], 
    subSections: [
      { id: 'sales', label: 'SALES', tabs: ['DAILY', 'PROJECTIONS'] },
      { id: 'planning', label: 'PLANNING', tabs: ['OPEX', 'CAPEX'] }
    ]
  },
  {
    id: 'inventory',
    label: 'INVENTORY',
    icon: Package,
    color: COLORS.blue,
    roles: ['operator', 'superuser'],
    subSections: [
      { id: 'stock', label: 'STOCK MGMT', tabs: ['SEED', 'NUTRIENT', 'EQUIP'] },
      { id: 'barcode', label: 'BARCODE', tabs: ['GENERATION', 'TRACKING'] }
    ]
  },
  {
    id: 'grow_cycles',
    label: 'GROW CYCLES',
    icon: Droplet,
    color: COLORS.orange,
    roles: ['operator', 'superuser'],
    subSections: [
      { id: 'tracking', label: 'TRACKING', tabs: ['ACTIVE CYCLES', 'HISTORY'] },
      { id: 'stages', label: 'STAGES', tabs: ['GERMINATION', 'BLACKOUT', 'FULL LIGHT', 'HARVEST'] }
    ]
  }
];

// --- REUSABLE LCARS COMPONENTS ---
const LcarsButton = ({ label, icon: Icon, color, onClick, active, className = "", indent = false, small = false }) => (
  <button
    onClick={() => {
      triggerHaptic();
      onClick();
    }}
    className={`
      flex items-center justify-between w-full px-4 mb-2
      rounded-l-full rounded-r-none transition-all duration-75
      hover:opacity-85 active:brightness-150 active:scale-[0.98]
      ${active ? 'opacity-100 brightness-110 font-bold' : 'opacity-70'}
      ${indent ? 'ml-6 rounded-l-3xl border-l-4 border-black' : ''}
      ${small ? 'py-1 text-sm' : 'py-3 text-base md:text-lg'}
      ${className}
    `}
    style={{ backgroundColor: color, color: '#000' }}
  >
    <div className="flex items-center gap-3">
      {Icon && <Icon size={small ? 16 : 20} className={active ? "animate-pulse" : ""} />}
      <span className="tracking-wider text-left">{label}</span>
    </div>
  </button>
);

const LcarsTab = ({ label, color, active, onClick }) => (
  <button
    onClick={() => {
      triggerHaptic();
      onClick();
    }}
    className={`
      px-6 py-1 rounded-t-2xl rounded-b-none border-b-4 
      transition-all duration-75 text-sm font-bold tracking-widest
      ${active ? 'opacity-100 brightness-110' : 'opacity-50 hover:opacity-75'}
    `}
    style={{ backgroundColor: color, borderColor: active ? '#fff' : 'transparent', color: '#000' }}
  >
    {label}
  </button>
);

// --- MAIN APPLICATION SHELL ---
export default function App() {
  // Global State
  const [timestamp, setTimestamp] = useState("");
  const [currentUser, setCurrentUser] = useState(null); 
  
  // Navigation State
  const [activeNav, setActiveNav] = useState('overview'); // 'alarms' represents the triage view
  const [activeSubNav, setActiveSubNav] = useState(null);
  const [activeTab, setActiveTab] = useState(null);
  
  // Admin Zone 4 State
  const [isZone4Open, setIsZone4Open] = useState(false);

  // Login Module State
  const [loginMode, setLoginMode] = useState('pin'); 
  const [pinInput, setPinInput] = useState("");
  const [loginError, setLoginError] = useState(false);

  // Alarms State
  const [alarms, setAlarms] = useState([]);

  // Update Clock
  useEffect(() => {
    const timer = setInterval(() => {
      const d = new Date();
      const pad = (n) => n.toString().padStart(2, '0');
      const formatted = `${pad(d.getDate())}${pad(d.getMonth() + 1)}${d.getFullYear()}.${pad(d.getHours())}${pad(d.getMinutes())}.${pad(d.getSeconds())}`;
      setTimestamp(formatted);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync SubNav and Tabs when Main Nav changes
  useEffect(() => {
    if (activeNav === 'alarms') {
      setActiveSubNav(null);
      setActiveTab(null);
      return;
    }
    const activeNavObj = NAV_STRUCTURE.find(n => n.id === activeNav);
    if (activeNavObj && activeNavObj.subSections.length > 0) {
      setActiveSubNav(activeNavObj.subSections[0].id);
      setActiveTab(activeNavObj.subSections[0].tabs[0] || null);
    } else {
      setActiveSubNav(null);
      setActiveTab(null);
    }
  }, [activeNav]);

  // Handle PIN Input logic
  const handlePinInput = (num) => {
    if (pinInput.length < 6) {
      setPinInput(prev => prev + num);
      triggerHaptic(20);
    }
  };

  const handleLoginSubmit = (e) => {
    if (e) e.preventDefault();
    if (pinInput === '1234' || pinInput === 'operator') {
      setCurrentUser({ id: 'U-01', name: 'Farm Op 1', role: 'operator' });
      setLoginError(false);
      setPinInput("");
    } else if (pinInput === '9999' || pinInput === 'admin') {
      setCurrentUser({ id: 'S-01', name: 'Master Control', role: 'superuser' });
      setLoginError(false);
      setPinInput("");
    } else {
      setLoginError(true);
      triggerHaptic([100, 50, 100]); 
      setPinInput("");
      setTimeout(() => setLoginError(false), 2000);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsZone4Open(false);
    setActiveNav('overview');
  };

  // --- ALARM LOGIC ---
  const activeCritical = alarms.some(a => a.severity === 'CRITICAL');
  const activeWarning = alarms.some(a => a.severity === 'WARNING');
  const activeDrift = alarms.some(a => a.severity === 'DRIFT');

  const unackedCritical = alarms.some(a => a.severity === 'CRITICAL' && !a.acknowledged);
  const unackedWarning = alarms.some(a => a.severity === 'WARNING' && !a.acknowledged);
  const unackedDrift = alarms.some(a => a.severity === 'DRIFT' && !a.acknowledged);

  const isBlinking = unackedCritical || unackedWarning || unackedDrift;

  let systemColor = COLORS.green;
  let systemLabel = '[ OPTIMAL ]';

  if (activeCritical) {
    systemColor = COLORS.red;
    systemLabel = '[ CRITICAL ]';
  } else if (activeWarning) {
    systemColor = COLORS.yellow;
    systemLabel = '[ WARNING ]';
  } else if (activeDrift) {
    systemColor = COLORS.blue;
    systemLabel = '[ DRIFT ]';
  }

  const handleAddTestAlarm = (severity) => {
    const newAlarm = {
      id: Date.now(),
      severity,
      message: severity === 'CRITICAL' ? 'Main Pump Failure detected in Zone A. Flow rate 0L/m.' : 'pH Level Drift Detected. Approaching limit.',
      module: 'telemetry',
      subNav: 'live_solution',
      tab: 'pH & EC',
      timestamp: timestamp,
      acknowledged: false,
    };
    setAlarms(prev => [newAlarm, ...prev]);
  };

  const handleAcknowledgeAlarm = (id) => {
    setAlarms(prev => prev.map(a => a.id === id ? { ...a, acknowledged: true } : a));
    triggerHaptic();
  };

  const handleResolveAlarm = (id) => {
    setAlarms(prev => prev.filter(a => a.id !== id));
    triggerHaptic();
  };

  const handleGoToModule = (alarm) => {
    setActiveNav(alarm.module);
    setActiveSubNav(alarm.subNav);
    setActiveTab(alarm.tab);
    triggerHaptic();
  };

  // --- RENDER FUNCTIONS ---

  // Module 00: Login Interface
  const renderLogin = () => (
    <div className="h-full w-full flex flex-col lg:flex-row items-center justify-center p-8 md:p-16 gap-12 lg:gap-24 overflow-y-auto hide-scrollbar">
      <div className="flex-1 w-full max-w-lg flex flex-col justify-center">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 border-b-4 pb-4 gap-4" style={{ borderColor: COLORS.orange }}>
          <h2 className="text-3xl lg:text-4xl tracking-widest text-white uppercase font-light">
            {loginMode === 'pin' ? 'AUTHORIZATION REQUIRED' : 'SECURE CREDENTIALS'}
          </h2>
          <button 
            onClick={() => setLoginMode(loginMode === 'pin' ? 'password' : 'pin')}
            className="text-gray-400 hover:text-white transition-colors flex-shrink-0 mb-1"
          >
            {loginMode === 'pin' ? <Keyboard size={32} /> : <Hash size={32} />}
          </button>
        </div>

        <div className="p-6 border-l-4 bg-[#0a0a0a] text-blue-200 text-sm md:text-base rounded-r-xl shadow-lg" style={{ borderColor: COLORS.blue }}>
          <p className="font-bold mb-4 opacity-60 tracking-widest uppercase border-b border-blue-900 pb-2">PREVIEW INSTRUCTIONS // ACCESS MATRIX</p>
          <ul className="list-disc pl-5 space-y-3 opacity-90 tracking-wider">
            <li>PIN <strong className="text-white text-lg bg-blue-900/30 px-2 py-1 rounded">1234</strong> = Operator <span className="opacity-50 text-xs ml-2">(No Zone 4 Access)</span></li>
            <li>PIN <strong className="text-white text-lg bg-blue-900/30 px-2 py-1 rounded">9999</strong> = Superuser <span className="opacity-50 text-xs ml-2">(Zone 4 Access)</span></li>
          </ul>
        </div>

        {loginError && (
          <div className="mt-8 p-4 bg-red-900/20 text-red-500 font-bold tracking-widest text-center animate-pulse border border-red-500/50 rounded uppercase shadow-[0_0_15px_rgba(204,102,102,0.3)]">
            [ Access Denied - Invalid Credentials ]
          </div>
        )}
      </div>

      <div className="w-full max-w-md flex flex-col justify-center lg:border-l-2 lg:pl-16 lg:py-8" style={{ borderColor: COLORS.panel }}>
        {loginMode === 'pin' ? (
          <div className="flex flex-col items-center w-full">
            <div className="w-full h-20 bg-[#0a0a0a] mb-8 rounded flex items-center justify-center text-4xl tracking-[1em] text-white border-b-4 shadow-inner" style={{ borderColor: COLORS.blue }}>
              {pinInput.padEnd(6, '·').split('').map((char, i) => (
                <span key={i} className={char !== '·' ? 'text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]' : 'text-gray-700'}>{char}</span>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-4 w-full">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                <button 
                  key={num}
                  onClick={() => handlePinInput(num.toString())}
                  className="h-20 rounded-full text-black font-bold text-3xl active:scale-95 transition-transform"
                  style={{ backgroundColor: COLORS.orange }}
                >
                  {num}
                </button>
              ))}
              <button 
                onClick={() => setPinInput(prev => prev.slice(0, -1))}
                className="h-20 rounded-full text-black font-bold text-xl active:scale-95 transition-transform"
                style={{ backgroundColor: COLORS.red }}
              >
                CLR
              </button>
              <button 
                onClick={() => handlePinInput('0')}
                className="h-20 rounded-full text-black font-bold text-3xl active:scale-95 transition-transform"
                style={{ backgroundColor: COLORS.orange }}
              >
                0
              </button>
              <button 
                onClick={handleLoginSubmit}
                className="h-20 rounded-full text-black font-bold text-xl active:scale-95 transition-transform"
                style={{ backgroundColor: COLORS.green }}
              >
                ENT
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleLoginSubmit} className="flex flex-col gap-6 w-full">
            <input 
              type="text" 
              placeholder="USERNAME" 
              className="w-full h-16 bg-[#0a0a0a] text-white px-6 tracking-widest text-lg outline-none border-b-4 focus:border-white transition-colors"
              style={{ borderColor: COLORS.blue }}
              onChange={(e) => setPinInput(e.target.value)}
            />
            <input 
              type="password" 
              placeholder="PASSWORD" 
              className="w-full h-16 bg-[#0a0a0a] text-white px-6 tracking-widest text-lg outline-none border-b-4 focus:border-white transition-colors"
              style={{ borderColor: COLORS.blue }}
            />
            <button 
              type="submit"
              className="h-16 mt-6 text-black font-bold tracking-widest text-xl rounded-full active:scale-95 transition-transform"
              style={{ backgroundColor: COLORS.green }}
            >
              AUTHENTICATE
            </button>
          </form>
        )}
      </div>
    </div>
  );

  // Alarms System View Module
  const renderAlarmsView = () => (
    <div className="p-6 h-full text-white overflow-y-auto hide-scrollbar">
      <h1 className="text-3xl font-light tracking-widest mb-6 opacity-80 uppercase border-b border-gray-800 pb-2 flex items-center gap-4">
        <AlertTriangle size={32} color={COLORS.yellow} /> SYSTEM ALARMS
      </h1>
      
      {alarms.length === 0 ? (
        <div className="text-gray-500 tracking-widest uppercase border border-gray-800 p-8 rounded-lg text-center bg-[#0a0a0a]">
          No active alarms in the system.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {alarms.map(alarm => (
            <div 
              key={alarm.id} 
              className={`p-4 md:p-6 border-l-4 bg-[#0a0a0a] flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 rounded-r-lg shadow-md
                ${alarm.severity === 'CRITICAL' ? 'border-red-500' : 'border-yellow-500'}
                ${!alarm.acknowledged && alarm.severity === 'CRITICAL' ? 'animate-[pulse_2s_ease-in-out_infinite] bg-red-950/20' : ''}
              `}
            >
              <div className="flex-1">
                <h3 className={`font-bold tracking-widest text-lg md:text-xl
                  ${alarm.severity === 'CRITICAL' ? 'text-red-500' : 'text-yellow-500'}
                `}>
                  [{alarm.severity}] - {alarm.acknowledged ? 'ACKNOWLEDGED' : 'UNACKNOWLEDGED'}
                </h3>
                <p className="opacity-90 mt-2 text-base">{alarm.message}</p>
                <div className="text-xs opacity-50 mt-4 font-mono flex flex-col gap-1">
                  <span>TIME: {alarm.timestamp}</span>
                  <span>LOCATION: {alarm.module.toUpperCase()} // {alarm.subNav.toUpperCase()} // {alarm.tab.toUpperCase()}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                {!alarm.acknowledged && (
                  <button
                    onClick={() => handleAcknowledgeAlarm(alarm.id)}
                    disabled={alarm.severity === 'CRITICAL' && currentUser?.role !== 'superuser'}
                    className="px-6 py-3 bg-gray-800 hover:bg-gray-700 text-sm tracking-widest disabled:opacity-30 disabled:cursor-not-allowed uppercase font-bold flex-1"
                  >
                    {alarm.severity === 'CRITICAL' && currentUser?.role !== 'superuser' ? 'SUPERUSER REQ' : 'ACKNOWLEDGE'}
                  </button>
                )}
                
                {alarm.acknowledged && (
                  <button
                    onClick={() => handleResolveAlarm(alarm.id)}
                    className="px-6 py-3 bg-green-900/30 text-green-500 hover:bg-green-900/50 text-sm tracking-widest border border-green-900 uppercase font-bold flex-1"
                  >
                    RESOLVE (CLEAR)
                  </button>
                )}

                <button
                  onClick={() => handleGoToModule(alarm)}
                  className="px-6 py-3 bg-blue-900/30 text-blue-400 hover:bg-blue-900/50 text-sm tracking-widest border border-blue-900 uppercase font-bold flex-1"
                >
                  GO TO MODULE
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // Content rendering for active module
  const renderActiveModule = () => {
    if (activeNav === 'alarms') {
      return renderAlarmsView();
    }

    return (
      <div className="p-6 h-full text-white overflow-y-auto hide-scrollbar">
        <h1 className="text-3xl font-light tracking-widest mb-2 opacity-50 uppercase border-b border-gray-800 pb-2">
          {activeNav} {activeSubNav ? `// ${activeSubNav}` : ''}
        </h1>
        
        <div className="mt-8 flex flex-col items-center justify-center h-64 border-2 border-dashed border-gray-800 rounded-xl bg-[#0a0a0a]">
          <MonitorSmartphone size={48} className="mb-4 opacity-20" />
          <p className="tracking-widest opacity-50 uppercase text-center">
            {activeTab ? `${activeTab} MODULE CONNECTED` : 'MODULE CONNECTED'} <br/>
            <span className="text-xs">AWAITING SENSOR TELEMETRY...</span>
          </p>
          
          {/* Debug/Test Buttons to simulate physical alarms */}
          <div className="mt-8 flex flex-wrap gap-2 justify-center">
            <button onClick={() => handleAddTestAlarm('WARNING')} className="px-4 py-2 bg-yellow-500/10 text-yellow-500 text-xs tracking-widest rounded border border-yellow-500/50 hover:bg-yellow-500/20 uppercase font-bold">Trigger Warning</button>
            <button onClick={() => handleAddTestAlarm('CRITICAL')} className="px-4 py-2 bg-red-500/10 text-red-500 text-xs tracking-widest rounded border border-red-500/50 hover:bg-red-500/20 uppercase font-bold">Trigger Critical</button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen w-full bg-black p-2 md:p-4 font-sans select-none overflow-hidden">
      
      {/* ZONE 2: Left Navigation Sidebar */}
      <div className="w-24 md:w-56 flex flex-col mr-2 md:mr-4 h-full">
        
        {/* Subsection 2A: Top Elbow */}
        <div className="h-16 md:h-20 w-full rounded-tl-[3rem] mb-2 flex items-end justify-end pr-4 pb-2" style={{ backgroundColor: COLORS.orange }}>
          <span className="text-black font-bold tracking-widest text-lg md:text-2xl">HCC</span>
        </div>

        {/* Subsection 2B: Navigation Pills */}
        <div className="flex-1 overflow-y-auto hide-scrollbar flex flex-col py-2 w-full pr-1">
          {currentUser && (
            <>
              {NAV_STRUCTURE.filter(nav => nav.roles.includes(currentUser.role)).map(nav => (
                <div key={nav.id} className="mb-2">
                  <LcarsButton 
                    label={nav.label} 
                    icon={nav.icon} 
                    color={nav.color} 
                    active={activeNav === nav.id} 
                    onClick={() => setActiveNav(nav.id)} 
                  />
                  
                  {activeNav === nav.id && nav.subSections.length > 0 && (
                    <div className="mt-1 flex flex-col gap-1 border-l-2 border-gray-800 ml-4 pl-2 py-1">
                      {nav.subSections.map(sub => (
                        <LcarsButton 
                          key={sub.id}
                          label={sub.label} 
                          color={nav.color} 
                          active={activeSubNav === sub.id} 
                          onClick={() => setActiveSubNav(sub.id)} 
                          indent={true}
                          small={true}
                        />
                      ))}
                    </div>
                  )}
                </div>
              ))}
              
              <div className="mt-auto pt-4 border-t border-gray-900">
                <LcarsButton 
                  label="LOGOUT" 
                  icon={LogOut} 
                  color={COLORS.red} 
                  active={false} 
                  onClick={handleLogout} 
                  className="py-2 text-sm" 
                />
              </div>
            </>
          )}
        </div>

        {/* Subsection 2C: Bottom Elbow */}
        <div className="h-14 md:h-16 w-full rounded-bl-[3rem] mt-2 flex items-start justify-end p-3" style={{ backgroundColor: COLORS.blue }}>
          <span className="text-black font-bold tracking-widest text-xs md:text-sm">{timestamp}</span>
        </div>

      </div>

      {/* ZONE 1 & ZONE 3: Right Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* Zone 1: Security Header */}
        <div className="h-16 md:h-20 w-full flex items-center justify-between mb-2 pb-2 border-b-4" style={{ borderColor: COLORS.orange }}>
          <h1 className="text-white text-xl md:text-3xl font-light tracking-widest uppercase truncate pr-4">
            HYDRAFARM COMMAND CENTRE <span className="text-xs md:text-sm text-gray-500 ml-2">// ver 1.3</span>
          </h1>
          
          <div className="flex items-center gap-4">
            {/* Zone 4 Settings Access Toggle (Visible to ALL logged-in users) */}
            {currentUser && (
              <button 
                onClick={() => setIsZone4Open(!isZone4Open)}
                className={`p-2 rounded transition-colors ${isZone4Open ? 'bg-white text-black' : 'text-gray-500 hover:text-white'}`}
              >
                <Settings size={24} />
              </button>
            )}

            {/* The Status Capsule */}
            <div 
              onClick={() => {
                if (currentUser) {
                  triggerHaptic();
                  setActiveNav('alarms');
                }
              }}
              className={`
                h-10 md:h-12 px-6 rounded-full flex items-center justify-center transition-all
                ${currentUser ? 'cursor-pointer' : 'cursor-default'}
                ${isBlinking ? 'animate-pulse scale-105' : ''}
              `}
              style={{ 
                backgroundColor: systemColor,
                boxShadow: isBlinking ? `0 0 20px ${systemColor}` : 'none'
              }}
            >
              <span className="text-black font-bold tracking-widest text-sm md:text-lg">
                {systemLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic Canvas Area */}
        <div className="flex-1 h-full overflow-hidden relative rounded-tr-3xl rounded-br-3xl flex flex-col" style={{ backgroundColor: COLORS.panel }}>
          
          {/* Zone 4: Hidden Overlay (Dynamic Content based on RBAC) */}
          {isZone4Open && currentUser && (
            <div 
              className="absolute top-0 right-0 w-80 h-full bg-black border-l-2 z-50 p-4 shadow-2xl flex flex-col" 
              style={{ borderColor: currentUser.role === 'superuser' ? COLORS.red : COLORS.blue }}
            >
              <div className="flex items-center justify-between text-white border-b border-gray-800 pb-4 mb-4">
                <span className="tracking-widest font-bold flex items-center gap-2">
                  <ShieldAlert size={18} color={currentUser.role === 'superuser' ? COLORS.red : COLORS.blue} /> 
                  {currentUser.role === 'superuser' ? 'SYSTEM OVERRIDE' : 'USER SETTINGS'}
                </span>
                <button onClick={() => setIsZone4Open(false)} className="text-gray-500 hover:text-white">X</button>
              </div>
              
              <div className="flex-1 overflow-y-auto space-y-6">
                
                {/* 4A: Superuser Only */}
                {currentUser.role === 'superuser' && (
                  <div>
                    <h3 className="text-xs text-gray-500 tracking-widest mb-2">4A: DISPLAY CALIBRATION</h3>
                    <button className="w-full text-left py-2 px-3 bg-[#111] text-white hover:bg-gray-800 text-sm tracking-widest border-l-2 border-gray-700">RUN PATTERN TEST</button>
                  </div>
                )}
                
                {/* 4B: Available to All */}
                <div>
                  <h3 className="text-xs text-gray-500 tracking-widest mb-2">4B: SETTINGS</h3>
                  <button className="w-full text-left py-2 px-3 bg-[#111] text-white hover:bg-gray-800 text-sm tracking-widest border-l-2 border-blue-500">SESSION TIMEOUT</button>
                </div>

                {/* 4C: Superuser Only */}
                {currentUser.role === 'superuser' && (
                  <div>
                    <h3 className="text-xs text-gray-500 tracking-widest mb-2">4C: ADMIN / OVERRIDE</h3>
                    <button className="w-full text-left py-2 px-3 bg-[#111] text-white hover:bg-gray-800 text-sm tracking-widest flex items-center gap-2 border-l-2 border-red-500 mb-2"><Cpu size={14}/> SWARM DIAGNOSTICS</button>
                    <button className="w-full text-left py-2 px-3 bg-[#111] text-white hover:bg-gray-800 text-sm tracking-widest flex items-center gap-2 border-l-2 border-red-500 mb-2"><ThermometerSun size={14}/> SIMULATION MODE</button>
                    <button className="w-full text-left py-2 px-3 bg-[#111] text-white hover:bg-gray-800 text-sm tracking-widest flex items-center gap-2 border-l-2 border-yellow-500"><Users size={14}/> USER MANAGEMENT</button>
                  </div>
                )}

              </div>
            </div>
          )}

          {/* Render User State */}
          {currentUser ? (
            <>
              {/* Zone 3A: Level 3 Sub-Sub-Tabs */}
              {activeSubNav && activeNav !== 'alarms' && (
                <div className="w-full flex px-4 pt-4 gap-1 border-b border-gray-800">
                  {NAV_STRUCTURE.find(n => n.id === activeNav)?.subSections.find(s => s.id === activeSubNav)?.tabs.map(tab => (
                    <LcarsTab 
                      key={tab} 
                      label={tab} 
                      color={NAV_STRUCTURE.find(n => n.id === activeNav).color} 
                      active={activeTab === tab}
                      onClick={() => setActiveTab(tab)}
                    />
                  ))}
                </div>
              )}
              
              {/* Zone 3B: Module Injection */}
              <div className="flex-1 relative">
                {renderActiveModule()}
              </div>
            </>
          ) : (
            renderLogin()
          )}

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