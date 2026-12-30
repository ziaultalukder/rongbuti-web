// Demo address data only. Replace with complete location API data later.
export const CHECKOUT_LOCATIONS = {
  Dhaka: {
    Dhaka: ['Dhaka Metropolitan Area', 'Savar', 'Keraniganj', 'Dhamrai', 'Dohar', 'Nawabganj'],
    Gazipur: ['Gazipur Sadar', 'Kaliakair', 'Kapasia', 'Sreepur', 'Kaliganj'],
    Narayanganj: ['Narayanganj Sadar', 'Bandar', 'Rupganj', 'Sonargaon', 'Araihazar']
  },
  Chattogram: {
    Chattogram: ['Chattogram City', 'Sitakunda', 'Patiya', 'Hathazari', 'Rangunia'],
    "Cox's Bazar": ["Cox's Bazar Sadar", 'Ramu', 'Teknaf', 'Ukhiya', 'Chakaria'],
    Cumilla: ['Cumilla Adarsha Sadar', 'Daudkandi', 'Chandina', 'Burichang']
  },
  Rajshahi: {
    Rajshahi: ['Rajshahi City', 'Paba', 'Godagari', 'Tanore', 'Bagha'],
    Bogura: ['Bogura Sadar', 'Sherpur', 'Shibganj', 'Gabtali']
  },
  Khulna: {
    Khulna: ['Khulna City', 'Dumuria', 'Batiaghata', 'Rupsa', 'Dighalia'],
    Jashore: ['Jashore Sadar', 'Abhaynagar', 'Chaugachha', 'Jhikargachha']
  },
  Sylhet: {
    Sylhet: ['Sylhet Sadar', 'Beanibazar', 'Golapganj', 'Gowainghat'],
    Moulvibazar: ['Moulvibazar Sadar', 'Sreemangal', 'Kulaura']
  },
  Barishal: {
    Barishal: ['Barishal Sadar', 'Bakerganj', 'Babuganj', 'Uzirpur'],
    Patuakhali: ['Patuakhali Sadar', 'Kalapara', 'Galachipa']
  },
  Rangpur: {
    Rangpur: ['Rangpur Sadar', 'Mithapukur', 'Badarganj', 'Pirgachha'],
    Dinajpur: ['Dinajpur Sadar', 'Birganj', 'Parbatipur']
  },
  Mymensingh: {
    Mymensingh: ['Mymensingh Sadar', 'Trishal', 'Muktagacha', 'Bhaluka'],
    Jamalpur: ['Jamalpur Sadar', 'Melandaha', 'Islampur']
  }
} as const;

type DistrictMap = Readonly<Record<string, readonly string[]>>;
const locations: Readonly<Record<string, DistrictMap>> = CHECKOUT_LOCATIONS;

export const DIVISIONS = Object.keys(CHECKOUT_LOCATIONS);

export function getDistricts(division: string): readonly string[] {
  return Object.hasOwn(locations, division) ? Object.keys(locations[division] ?? {}) : [];
}

export function getAreas(division: string, district: string): readonly string[] {
  if (!Object.hasOwn(locations, division)) return [];
  const districts = locations[division];
  return districts && Object.hasOwn(districts, district) ? districts[district] ?? [] : [];
}

export function isLocationValid(division: string, district: string, area: string): boolean {
  return getAreas(division, district).includes(area);
}

export const DELIVERY_FEES = {
  dhakaDistrict: 60,
  outsideDhaka: 120
} as const;

export const DEMO_COUPON = 'RONG10';
export const COUPON_PERCENT = 10;
