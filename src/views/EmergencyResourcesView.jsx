// ============================================================
// EmergencyResourcesView.jsx — Emergency Resources & Contacts
// ============================================================
import { useState } from 'react';
import { Phone, Heart, Shield, AlertCircle, ChevronDown, ChevronUp, Download, Home, Globe, Users, Lock, Wifi } from 'lucide-react';

const EMERGENCY_CONTACTS = [
  {
    id: 'police',
    label: 'Emergency Police',
    number: '911',
    description: 'Immediate life-threatening emergencies, active crimes in progress',
    color: 'red',
    icon: AlertCircle,
    available: '24/7',
  },
  {
    id: 'non-emergency',
    label: 'Police Non-Emergency',
    number: '(555) 867-5309',
    description: 'Non-urgent crimes, noise complaints, traffic incidents, property reports',
    color: 'amber',
    icon: Phone,
    available: '24/7',
  },
  {
    id: 'mental-health',
    label: 'Mental Health Crisis Line',
    number: '988',
    description: 'Suicide prevention, mental health crisis, emotional distress support',
    color: 'blue',
    icon: Heart,
    available: '24/7 • Free & Confidential',
  },
  {
    id: 'domestic',
    label: 'Domestic Violence Hotline',
    number: '1-800-799-7233',
    description: 'Confidential support for victims of domestic abuse and violence',
    color: 'purple',
    icon: Shield,
    available: '24/7 • TTY: 1-800-787-3224',
  },
  {
    id: 'cyber',
    label: 'Cyber Crime Reporting',
    number: 'ic3.gov',
    description: 'FBI Internet Crime Complaint Center — report online fraud, scams, cyberattacks',
    color: 'cyan',
    icon: Globe,
    available: 'Online 24/7',
  },
  {
    id: 'child-protective',
    label: 'Child Protective Services',
    number: '1-800-422-4453',
    description: 'Report suspected child abuse, neglect, or endangerment. Calls are confidential.',
    color: 'amber',
    icon: Users,
    available: '24/7 Hotline',
  },
];

const SAFETY_TOOLKITS = [
  {
    id: 'neighborhood-watch',
    title: 'Neighborhood Watch Setup Guide',
    icon: Users,
    color: 'blue',
    items: [
      'Contact your local police department to register your block\'s watch program',
      'Designate 2–3 block captains responsible for communication and coordination',
      'Set up a private group chat (WhatsApp, Nextdoor) for secure neighbor communication',
      'Establish a check-in protocol: weekly updates and monthly in-person meetings',
      'Create a shared suspicious activity log with photos, descriptions, and timestamps',
      'Install visible "Neighborhood Watch in Effect" signage at key entry points',
      'Coordinate with local officers for quarterly community safety briefings',
      'Develop an emergency phone tree for rapid communication during incidents',
    ],
  },
  {
    id: 'home-security',
    title: 'Home Security Checklist',
    icon: Home,
    color: 'emerald',
    items: [
      'Install deadbolt locks on all exterior doors — single-cylinder with Grade 1 rating',
      'Secure sliding doors with a drop bar or pin system to prevent forced entry',
      'Add motion-activated exterior lighting at all entry points and dark areas',
      'Install a video doorbell and at least two external cameras covering blind spots',
      'Keep hedges and bushes trimmed below window sill level to eliminate hiding spots',
      'Install window locks and security film to slow forced-entry attempts',
      'Use interior light timers when away to simulate occupancy',
      'Consider a monitored alarm system with cellular backup (not just Wi-Fi)',
      'Reinforce door frames with a heavy-duty strike plate using 3-inch screws',
      'Never advertise vacations or expensive purchases on social media',
    ],
  },
  {
    id: 'cyber-safety',
    title: 'Cyber-Safety Protocols',
    icon: Wifi,
    color: 'cyan',
    items: [
      'Use a password manager — create unique 16+ character passwords for every account',
      'Enable Two-Factor Authentication (2FA) on all critical accounts (email, banking)',
      'Never click links or download attachments from unverified email senders',
      'Keep all devices and apps updated — patches fix known security vulnerabilities',
      'Use a VPN when connecting to public Wi-Fi networks',
      'Monitor your financial statements and credit reports monthly for anomalies',
      'Configure your router with WPA3 encryption and a non-default admin password',
      'Regularly backup data to an offline encrypted drive (3-2-1 backup rule)',
      'Be wary of unsolicited phone calls requesting personal information — hang up and call back officially',
      'Report phishing attempts to reportphishing@apwg.org and your bank/provider',
    ],
  },
  {
    id: 'personal-safety',
    title: 'Personal Safety Awareness',
    icon: Lock,
    color: 'red',
    items: [
      'Stay aware of your surroundings — avoid phone use in unfamiliar or isolated areas',
      'Trust your instincts: if a situation feels wrong, remove yourself from it immediately',
      'Share your location and itinerary with a trusted contact when traveling alone',
      'Vary your daily routines — predictable patterns can be exploited',
      'Park in well-lit, populated areas and always check your surroundings before entering your vehicle',
      'Know the locations of the nearest police stations, hospitals, and safe spaces in your area',
      'Keep phone charged and emergency numbers memorized in case of device loss',
      'Take a certified self-defense course — awareness and de-escalation are primary skills',
    ],
  },
];

const COLOR_MAP = {
  red: { btn: 'bg-red-500/20 border-red-500/30 text-red-400 hover:border-red-400/50 glow-red', badge: 'text-red-400 bg-red-500/10 border-red-500/20', icon: 'text-red-400' },
  amber: { btn: 'bg-amber-500/20 border-amber-500/30 text-amber-400 hover:border-amber-400/50 glow-amber', badge: 'text-amber-400 bg-amber-500/10 border-amber-500/20', icon: 'text-amber-400' },
  blue: { btn: 'bg-blue-500/20 border-blue-500/30 text-blue-400 hover:border-blue-400/50 glow-blue', badge: 'text-blue-400 bg-blue-500/10 border-blue-500/20', icon: 'text-blue-400' },
  cyan: { btn: 'bg-cyan-500/20 border-cyan-500/30 text-cyan-400 hover:border-cyan-400/50 glow-cyan', badge: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20', icon: 'text-cyan-400' },
  purple: { btn: 'bg-purple-500/20 border-purple-500/30 text-purple-400 hover:border-purple-400/50 glow-purple', badge: 'text-purple-400 bg-purple-500/10 border-purple-500/20', icon: 'text-purple-400' },
  emerald: { btn: 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400 hover:border-emerald-400/50 glow-emerald', badge: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', icon: 'text-emerald-400' },
};

export default function EmergencyResourcesView() {
  const [openKit, setOpenKit] = useState(null);

  return (
    <div className="flex flex-col h-full overflow-y-auto bg-[#051424]">
      {/* Background decoration elements */}
      <div className="absolute top-[-10%] right-[-10%] w-[30%] h-[30%] bg-cyan-500/5 rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[30%] h-[30%] bg-red-500/5 rounded-full blur-[80px] pointer-events-none" />

      <div className="max-w-4xl mx-auto w-full p-6 space-y-8 relative z-10">
        {/* Header */}
        <div className="border-b border-cyan-500/10 pb-4">
          <h1 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
            <div className="w-10 h-10 bg-rose-500/15 border border-rose-500/30 rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(239,68,68,0.15)]">
              <Phone className="w-5 h-5 text-rose-400" />
            </div>
            Emergency Resources & Contacts
          </h1>
          <p className="text-slate-400 text-sm mt-2 leading-relaxed">
            Critical contact hotlines, specialized support channels, and community protection playbooks. In immediate physical danger — dial <strong className="text-rose-400">911</strong>.
          </p>
        </div>

        {/* Emergency banner */}
        <div className="rounded-xl p-5 bg-red-950/30 border border-red-500/30 glow-red flex flex-col md:flex-row items-center gap-4 shadow-lg">
          <div className="w-12 h-12 rounded-xl bg-red-500/20 border border-red-500/30 flex items-center justify-center flex-shrink-0 shadow-[0_0_15px_rgba(239,68,68,0.2)]">
            <AlertCircle className="w-6 h-6 text-red-400" />
          </div>
          <div className="flex-1 text-center md:text-left">
            <div className="text-red-200 font-extrabold text-lg tracking-tight">Life-Threatening Emergency?</div>
            <div className="text-red-400/80 text-sm mt-0.5">
              Call <strong className="text-red-200">911</strong> immediately. Do not submit reports here for crimes in progress. Contact local dispatch directly.
            </div>
          </div>
          <a
            href="tel:911"
            className="emergency-btn flex-shrink-0 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-extrabold text-xl px-8 py-3 rounded-xl border border-red-600 shadow-lg shadow-red-600/30 transition-all transform hover:-translate-y-0.5"
          >
            📞 911
          </a>
        </div>

        {/* Contact Grid */}
        <div className="space-y-4">
          <h2 className="text-slate-200 font-extrabold text-lg flex items-center gap-2 tracking-tight">
            <Phone className="w-4.5 h-4.5 text-cyan-400" />
            Quick Contact Directory
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {EMERGENCY_CONTACTS.map(c => {
              const Icon = c.icon;
              const colors = COLOR_MAP[c.color] || COLOR_MAP.blue;
              return (
                <div
                  key={c.id}
                  className={`panel-elevated rounded-xl p-5 border transition-all duration-300 hover:border-cyan-500/40 group hover:scale-[1.01]`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-xl border flex-shrink-0 ${colors.badge} shadow-md`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-200 font-bold text-sm tracking-tight">{c.label}</span>
                        <span className="text-[9px] font-mono font-bold bg-[#051424] border border-cyan-500/10 px-2 py-0.5 rounded text-slate-400">
                          {c.available}
                        </span>
                      </div>
                      <div className="font-mono font-black text-xl mt-1 tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent group-hover:to-cyan-400 transition-colors">
                        {c.number}
                      </div>
                      <div className="text-slate-400 text-xs mt-2 leading-relaxed font-medium">
                        {c.description}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Safety Toolkits */}
        <div className="space-y-4">
          <h2 className="text-slate-200 font-extrabold text-lg flex items-center gap-2 tracking-tight">
            <Shield className="w-4.5 h-4.5 text-cyan-400" />
            Safety Playbooks & Toolkits
          </h2>
          <div className="space-y-3">
            {SAFETY_TOOLKITS.map(kit => {
              const Icon = kit.icon;
              const colors = COLOR_MAP[kit.color] || COLOR_MAP.blue;
              const isOpen = openKit === kit.id;

              return (
                <div 
                  key={kit.id} 
                  className={`panel rounded-xl overflow-hidden border transition-colors ${
                    isOpen ? 'border-cyan-500/35 shadow-lg shadow-cyan-500/5' : 'border-cyan-500/15 hover:border-cyan-500/30'
                  }`}
                >
                  <button
                    onClick={() => setOpenKit(isOpen ? null : kit.id)}
                    className="w-full flex items-center justify-between px-5 py-4 hover:bg-slate-800/10 transition-colors text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-lg border ${colors.badge}`}>
                        <Icon className="w-4.5 h-4.5" />
                      </div>
                      <span className="text-slate-200 font-bold text-sm tracking-tight">{kit.title}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-slate-500 text-xs font-mono font-bold">{kit.items.length} guidelines</span>
                      {isOpen
                        ? <ChevronUp className="w-4.5 h-4.5 text-cyan-400" />
                        : <ChevronDown className="w-4.5 h-4.5 text-slate-500" />}
                    </div>
                  </button>

                  <div className={`accordion-content ${isOpen ? 'open' : ''}`}>
                    <div className="px-5 pb-5">
                      <div className="grid grid-cols-1 gap-2.5 mb-4">
                        {kit.items.map((item, i) => (
                          <div key={i} className="flex items-start gap-3.5 p-3.5 bg-[#030d17]/80 rounded-lg border border-cyan-500/5">
                            <div className="w-6 h-6 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex-shrink-0 flex items-center justify-center text-xs font-extrabold font-mono text-cyan-400">
                              {String(i + 1).padStart(2, '0')}
                            </div>
                            <p className="text-slate-300 text-xs leading-relaxed font-medium mt-0.5">{item}</p>
                          </div>
                        ))}
                      </div>
                      <button className="btn-cyan-outline flex items-center gap-2 text-xs py-2 px-4">
                        <Download className="w-3.5 h-3.5" />
                        Download PDF Playbook
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer note */}
        <div className="text-center pt-6 border-t border-cyan-500/10">
          <div className="text-slate-500 text-xs font-mono leading-relaxed">
            CyberReport Emergency Resources — Updated June 2026<br />
            Information curated for community protection. Always corroborate hotline digits via official municipal websites.
          </div>
        </div>
      </div>
    </div>
  );
}
