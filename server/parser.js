// ============================================================
// parser.js — Smart Parser and State-Mapping Engine
// ============================================================

// State keywords mapping to match the exact keys in indiaStateData
const STATE_MAPPING = {
  maharashtra: {
    name: 'Maharashtra',
    code: 'MH',
    cities: ['mumbai', 'pune', 'nagpur', 'thane', 'nashik', 'aurangabad', 'solapur', 'navi mumbai']
  },
  delhi: {
    name: 'Delhi',
    code: 'DL',
    cities: ['delhi', 'new delhi', 'dwarka', 'rohini', 'connaught place', 'ncr', 'saket', 'karol bagh']
  },
  karnataka: {
    name: 'Karnataka',
    code: 'KA',
    cities: ['bengaluru', 'bangalore', 'mysuru', 'mysore', 'hubli', 'dharwad', 'mangalore', 'mangaluru', 'belagavi', 'belgaum']
  },
  uttar_pradesh: {
    name: 'Uttar Pradesh',
    code: 'UP',
    cities: ['lucknow', 'kanpur', 'noida', 'agra', 'varanasi', 'ghaziabad', 'prayagraj', 'allahabad', 'meerut']
  },
  tamil_nadu: {
    name: 'Tamil Nadu',
    code: 'TN',
    cities: ['chennai', 'coimbatore', 'madurai', 'trichy', 'tiruchirappalli', 'salem', 'tirunelveli']
  },
  rajasthan: {
    name: 'Rajasthan',
    code: 'RJ',
    cities: ['jaipur', 'jodhpur', 'udaipur', 'kota', 'ajmer', 'bikaner']
  },
  west_bengal: {
    name: 'West Bengal',
    code: 'WB',
    cities: ['kolkata', 'calcutta', 'howrah', 'darjeeling', 'siliguri', 'asansol']
  },
  madhya_pradesh: {
    name: 'Madhya Pradesh',
    code: 'MP',
    cities: ['bhopal', 'indore', 'jabalpur', 'gwalior', 'ujjain']
  },
  gujarat: {
    name: 'Gujarat',
    code: 'GJ',
    cities: ['gandhinagar', 'ahmedabad', 'surat', 'vadodara', 'rajkot', 'bhavnagar']
  },
  telangana: {
    name: 'Telangana',
    code: 'TS',
    cities: ['hyderabad', 'cyberabad', 'warangal', 'karimnagar', 'secunderabad']
  },
  bihar: {
    name: 'Bihar',
    code: 'BR',
    cities: ['patna', 'gaya', 'muzaffarpur', 'bhagalpur', 'darbhanga']
  },
  kerala: {
    name: 'Kerala',
    code: 'KL',
    cities: ['thiruvananthapuram', 'trivandrum', 'kochi', 'cochin', 'kozhikode', 'thrissur', 'malappuram']
  }
};

// Crime type keyword definitions
const CRIME_TYPE_KEYWORDS = {
  Cyber: {
    keywords: ['cyber', 'phishing', 'online', 'fraud', 'scam', 'ransomware', 'hacked', 'banking', 'upi', 'otp', 'carding', 'crypto'],
    categories: ['Phishing', 'Online Fraud', 'Identity Theft', 'Ransomware']
  },
  'Women & Child': {
    keywords: ['harassment', 'stalking', 'domestic', 'abuse', 'women', 'child', 'female', 'rape', 'minor', 'molestation', 'eve-teasing'],
    categories: ['Harassment', 'Domestic Violence', 'Stalking', 'Child Abuse']
  },
  Property: {
    keywords: ['theft', 'burglary', 'stolen', 'robbery', 'arson', 'shoplifting', 'loot', 'snatching', 'stole', 'break-in'],
    categories: ['Theft', 'Burglary', 'Vehicle Theft', 'Robbery']
  },
  Violent: {
    keywords: ['assault', 'fight', 'altercation', 'murder', 'homicide', 'rioting', 'clash', 'weapon', 'gun', 'stabbed', 'knife', 'violent', 'killed'],
    categories: ['Assault', 'Murder', 'Rioting', 'Public Disturbance']
  },
  'Suspicious Activity': {
    keywords: ['loitering', 'photographing', 'suspicious', 'package', 'trespassing', 'bag', 'unattended', 'spying', 'reconnaissance'],
    categories: ['Unattended Package', 'Suspicious Loitering', 'Trespassing']
  }
};

/**
 * Parses raw text report, maps it to a state, and structures it into a ShieldPulse Incident
 * @param {string} rawTitle - Headline or brief title
 * @param {string} rawText - Detailed description
 * @param {string} sourceUrl - Source link
 * @returns {object} - Structured incident object
 */
function parseReport(rawTitle, rawText, sourceUrl) {
  const combinedText = `${rawTitle} ${rawText}`.toLowerCase();
  
  // 1. Detect State
  let detectedStateKey = 'maharashtra'; // Default state fallback
  let detectedStateObj = STATE_MAPPING.maharashtra;
  let maxCityMatches = 0;

  for (const [stateKey, stateData] of Object.entries(STATE_MAPPING)) {
    let matches = 0;
    
    // Check state name match
    if (combinedText.includes(stateData.name.toLowerCase())) {
      matches += 5; // Weighted heavy
    }
    
    // Check city matches
    stateData.cities.forEach(city => {
      if (combinedText.includes(city)) {
        matches += 2;
      }
    });

    if (matches > maxCityMatches) {
      maxCityMatches = matches;
      detectedStateKey = stateKey;
      detectedStateObj = stateData;
    }
  }

  // 2. Detect Crime Type & Category
  let detectedType = 'Suspicious Activity';
  let detectedCategory = 'Suspicious Loitering';
  let maxTypeMatches = 0;

  for (const [type, data] of Object.entries(CRIME_TYPE_KEYWORDS)) {
    let matches = 0;
    data.keywords.forEach(keyword => {
      if (combinedText.includes(keyword)) {
        matches += 1;
      }
    });

    if (matches > maxTypeMatches) {
      maxTypeMatches = matches;
      detectedType = type;
      // Pick the first category of this type as default, or try to match category specifically
      detectedCategory = data.categories[0];
      data.categories.forEach(cat => {
        if (combinedText.includes(cat.toLowerCase())) {
          detectedCategory = cat;
        }
      });
    }
  }

  // 3. Detect Severity
  let severity = 'Medium';
  const criticalKeywords = ['murder', 'homicide', 'killed', 'bomb', 'blast', 'terror', 'weapons', 'armed robbery', 'dead'];
  const highKeywords = ['assault', 'kidnap', 'stalking', 'rape', 'ransomware', 'phishing', 'burglary', 'fraud'];
  const lowKeywords = ['loitering', 'noise', 'complaint', 'littering', 'minor dispute'];

  if (criticalKeywords.some(kw => combinedText.includes(kw))) {
    severity = 'Critical';
  } else if (highKeywords.some(kw => combinedText.includes(kw))) {
    severity = 'High';
  } else if (lowKeywords.some(kw => combinedText.includes(kw))) {
    severity = 'Low';
  }

  // 4. Generate Random Coordinates within the map grid limits
  const x = Math.floor(Math.random() * (480 - 120 + 1)) + 120; // 120 to 480
  const y = Math.floor(Math.random() * (350 - 90 + 1)) + 90;   // 90 to 350

  // 5. Generate Incident ID
  const randomId = Math.floor(8822 + Math.random() * 1000);
  const incId = `INC-${detectedStateObj.code}-${randomId}`;

  // 6. Format Date and Time
  const now = new Date();
  const dateStr = now.toISOString().split('T')[0]; // YYYY-MM-DD
  const timeStr = now.toTimeString().split(' ')[0].substring(0, 5); // HH:MM

  // 7. Format Location
  const matchedCity = detectedStateObj.cities.find(city => combinedText.includes(city));
  const cityCapitalized = matchedCity 
    ? matchedCity.charAt(0).toUpperCase() + matchedCity.slice(1) 
    : detectedStateObj.name === 'Delhi' ? 'New Delhi' : detectedStateObj.cities[0].charAt(0).toUpperCase() + detectedStateObj.cities[0].slice(1);
  
  const sector = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'][Math.floor(Math.random() * 5)];
  const location = `${cityCapitalized} — Sector ${sector}`;

  return {
    id: incId,
    type: detectedType,
    category: detectedCategory,
    date: dateStr,
    time: timeStr,
    location: location,
    zip: `${detectedStateObj.code}00${Math.floor(10 + Math.random() * 89)}`,
    severity: severity,
    status: 'Pending',
    unit: 'Unassigned',
    description: rawText + ` [Ingested automatically from ${sourceUrl}]`,
    coordinates: { x, y },
    notes: ['Report automatically ingested and mapped by AI Engine'],
    anonymous: true,
    contact: null,
    state: detectedStateKey
  };
}

module.exports = {
  parseReport
};
