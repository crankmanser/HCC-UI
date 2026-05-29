import React, { useState, useEffect } from 'react';
import { Activity, Beaker, Box, DollarSign, Settings, ShieldAlert, Cpu } from 'lucide-react';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [activeModule, setActiveModule] = useState('telemetry');
  const [stardate, setStardate] = useState('');

  useEffect(() => {
    const updateStardate = () => {
      const now = new Date();
      setStardate(`${now.getFullYear()}${now.getMonth() + 1}.${now.getDate()}${now.getHours()}${now.getMinutes()}`);
    };
    updateStardate();
    const interval = setInterval(updateStardate, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!isAuthenticated) {
    return (
      <LoginScreen 
        onLogin={(role) => { setIsAuthenticated(true); setUserRole(role); }} 
        stardate={stardate} 
      />
    );
  }

  return (
    <MainDashboard 
      activeModule={activeModule} 
      setActiveModule={setActiveModule} 
      userRole={userRole} 
      stardate={stardate} 
      onLogout={() => setIsAuthenticated(false)} 
    />
  );
}

function LoginScreen({ onLogin, stardate }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    const sanitizedUser = username.toLowerCase().trim();
    if (sanitizedUser === 'admin' && password === 'admin') onLogin('admin');
    else if (sanitizedUser === 'operator' && password === '1234') onLogin('operator');
    else setError('ACCESS DENIED. INVALID CREDENTIALS.');
  };

  return (
    <div className="w-screen h-screen bg-black text-white font-antonio tracking-widest flex overflow-hidden">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Antonio:wght@400;700&display=swap'); .font-antonio { font-family: 'Antonio', sans-serif; text-transform: uppercase; }`}</style>
      <div className="w-1/3 max-w-[300px] h-full flex flex-col pt-8 pl-4 pb-8 gap-2">
        <div className="w-full bg-lcars-orange h-32 rounded-tl-[3rem] rounded-bl-full flex items-end justify-end p-4 text-black text-4xl font-bold">HCC</div>
        <div className="w-full bg-lcars-blue h-16 rounded-l-full flex items-center justify-end pr-4 text-black text-xl">AUTH</div>
        <div className="w-full flex-1 bg-lcars-red rounded-tl-full rounded-bl-full mt-2 flex flex-col justify-end items-end p-4 text-black">
          <div>STARDATE</div><div className="text-2xl">{stardate}</div>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center p-8">
        <form onSubmit={handleLogin} className="w-full max-w-md space-y-6">
          <div className="text-lcars-orange text-5xl mb-8 border-b-4 border-lcars-orange pb-2">HYDRAFARM COMMAND</div>
          {error && <div className="text-lcars-red text-xl animate-pulse bg-lcars-red/20 p-2 rounded">{error}</div>}
          <div className="flex flex-col gap-2">
            <label className="text-lcars-blue text-xl">AUTHORIZATION CODE</label>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="bg-white text-black p-4 text-2xl rounded-full outline-none focus:border-4 focus:border-lcars-orange" />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-lcars-blue text-xl">SECURITY KEY</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="bg-white text-black p-4 text-2xl rounded-full outline-none focus:border-4 focus:border-lcars-orange" />
          </div>
          <div className="pt-8"><button type="submit" className="w-full bg-lcars-orange text-black font-bold text-3xl p-4 rounded-full hover:bg-lcars-tan active:scale-95">ENGAGE</button></div>
        </form>
      </div>
    </div>
  );
}

function MainDashboard({ activeModule, setActiveModule, userRole, stardate, onLogout }) {
  const navItems = [
    { id: 'telemetry', label: 'TELEMETRY', icon: Activity, color: 'bg-lcars-blue' },
    { id: 'nutrient', label: 'NUTRIENT', icon: Beaker, color: 'bg-lcars-pink' },
    { id: 'inventory', label: 'INVENTORY', icon: Box, color: 'bg-lcars-purple' },
    { id: 'pm', label: 'MAINTENANCE', icon: Settings, color: 'bg-lcars-yellow' },
  ];
  if (userRole === 'admin') {
    navItems.push({ id: 'financial', label: 'FINANCIAL', icon: DollarSign, color: 'bg-lcars-tan' });
    navItems.push({ id: 'ifas', label: 'iFAS SWARM', icon: Cpu, color: 'bg-lcars-orange' });
  }

  return (
    <div className="w-screen h-screen bg-black text-white font-antonio tracking-widest flex flex-col p-2 overflow-hidden">
      <div className="flex h-16 w-full gap-2 mb-2">
        <div className="w-64 bg-lcars-orange rounded-tl-[2rem] rounded-bl-full flex items-center justify-end pr-4 text-black font-bold text-3xl">HCC</div>
        <div className="flex-1 bg-lcars-orange h-6 mt-10 rounded-l-full rounded-r-full flex justify-between items-end pb-0.5 px-6 text-black font-bold">
          <span>COMMAND LEVEL: {userRole.toUpperCase()}</span><span>STARDATE: {stardate}</span>
        </div>
      </div>
      <div className="flex flex-1 gap-2 overflow-hidden">
        <div className="w-64 flex flex-col gap-2">
          {navItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeModule === item.id;
            return (
              <button key={item.id} onClick={() => setActiveModule(item.id)} className={`w-full h-16 ${item.color} rounded-l-full flex items-center justify-between px-6 text-black font-bold text-xl hover:brightness-125 ${isActive ? 'pl-8 brightness-125 border-r-8 border-white' : ''}`}>
                <span>{item.label}</span><IconComponent size={24} />
              </button>
            );
          })}
          <div className="flex-1 bg-lcars-blue rounded-tl-full rounded-bl-[2rem] mt-4 flex flex-col justify-end p-4 text-black">
             <button onClick={onLogout} className="bg-black text-lcars-red w-full py-2 rounded-full border-2 border-lcars-red hover:bg-lcars-red hover:text-black">LOGOUT</button>
          </div>
        </div>
        <div className="flex-1 bg-black border-4 border-lcars-blue rounded-3xl p-6 overflow-y-auto">
          <ModuleRouter activeModule={activeModule} />
        </div>
        <div className="w-24 flex flex-col gap-2">
          <div className="h-24 bg-lcars-red rounded-r-full flex flex-col items-center justify-center text-black font-bold text-sm cursor-pointer hover:bg-lcars-orange">
            <ShieldAlert size={32} className="animate-pulse" /><span>ALERTS</span>
          </div>
          <div className="h-full bg-lcars-blue rounded-tr-[2rem] rounded-br-[2rem]"></div>
        </div>
      </div>
    </div>
  );
}

function ModuleRouter({ activeModule }) {
  switch (activeModule) {
    case 'telemetry': return <div className="text-lcars-blue text-4xl">GROWING TELEMETRY (PHASE 4 PLACEHOLDER)</div>;
    case 'nutrient': return <div className="text-lcars-pink text-4xl">NUTRIENT DOSING (PHASE 5 PLACEHOLDER)</div>;
    case 'inventory': return <div className="text-lcars-purple text-4xl">INVENTORY & LOGISTICS (PHASE 6 PLACEHOLDER)</div>;
    case 'pm': return <div className="text-lcars-yellow text-4xl">PREVENTIVE MAINTENANCE (PHASE 7 PLACEHOLDER)</div>;
    case 'financial': return <div className="text-lcars-tan text-4xl">FINANCIAL HUB (PHASE 8 PLACEHOLDER)</div>;
    case 'ifas': return <div className="text-lcars-orange text-4xl">iFAS SWARM DIAGNOSTICS (PHASE 9 PLACEHOLDER)</div>;
    default: return <div className="text-white text-4xl">SYSTEM AWAITING INPUT</div>;
  }
}