import * as geo from 'bangladesh-geo-data';

export interface DistrictInfo {
  id: string;
  name: string;
  bnName: string;
  zone: 'inside_dhaka' | 'sub_dhaka' | 'outside_dhaka';
  deliveryCharge: number;
  upazilas?: string[];
}

export const DELIVERY_RATES = {
  inside_dhaka: 80,
  sub_dhaka: 100,
  outside_dhaka: 130,
} as const;

function getDistrictDetails(d: any): Pick<DistrictInfo, 'zone' | 'deliveryCharge'> {
  const normName = d.name.toLowerCase().trim();
  if (normName === 'dhaka' || d.id === 'dis-01') {
    return { zone: 'inside_dhaka', deliveryCharge: DELIVERY_RATES.inside_dhaka };
  } else if (
    normName === 'gazipur' ||
    normName === 'narayanganj' ||
    d.id === 'dis-03' ||
    d.id === 'dis-09'
  ) {
    return { zone: 'sub_dhaka', deliveryCharge: DELIVERY_RATES.sub_dhaka };
  }
  return { zone: 'outside_dhaka', deliveryCharge: DELIVERY_RATES.outside_dhaka };
}

export const BANGLADESH_DISTRICTS: DistrictInfo[] = geo.getAllDistricts().map((d) => {
  const details = getDistrictDetails(d);
  return {
    id: d.id,
    name: d.name,
    bnName: d.nameBn,
    zone: details.zone,
    deliveryCharge: details.deliveryCharge,
  };
});

export function getDistrictByNameOrId(identifier?: string): DistrictInfo | undefined {
  if (!identifier) return undefined;
  const clean = identifier.trim().toLowerCase();
  return BANGLADESH_DISTRICTS.find(
    (d) =>
      d.id.toLowerCase() === clean ||
      d.name.toLowerCase() === clean ||
      d.bnName === identifier
  );
}

export const getDistrictById = getDistrictByNameOrId;

export function getDeliveryChargeByDistrict(districtName?: string): number {
  const found = getDistrictByNameOrId(districtName);
  if (!found) return DELIVERY_RATES.outside_dhaka;
  return found.deliveryCharge;
}

export function getZoneByDistrict(
  districtName?: string
): 'inside_dhaka' | 'sub_dhaka' | 'outside_dhaka' {
  if (!districtName) return 'inside_dhaka';
  const found = getDistrictByNameOrId(districtName);
  if (found) return found.zone;

  const clean = districtName.trim().toLowerCase();
  if (clean.includes('dhaka') || clean === 'dis-01' || clean === 'ঢাকা') {
    return 'inside_dhaka';
  }
  if (
    clean.includes('gazipur') ||
    clean.includes('narayanganj') ||
    clean === 'dis-03' ||
    clean === 'dis-09'
  ) {
    return 'sub_dhaka';
  }
  return 'outside_dhaka';
}

export interface CartItemWithDeliveryRates {
  deliveryRates?: {
    isCustom?: boolean;
    insideDhaka?: number;
    subDhaka?: number;
    outsideDhaka?: number;
  } | null;
}

export function calculateCartDeliveryCharge(
  items: CartItemWithDeliveryRates[],
  districtNameOrId?: string,
): number {
  const zone = getZoneByDistrict(districtNameOrId);
  const defaultRate = DELIVERY_RATES[zone];

  if (!items || items.length === 0) {
    return defaultRate;
  }

  const rates = items.map((item) => {
    const ratesObj = item?.deliveryRates;
    if (ratesObj?.isCustom) {
      if (zone === 'inside_dhaka' && typeof ratesObj.insideDhaka === 'number' && ratesObj.insideDhaka >= 0) {
        return ratesObj.insideDhaka;
      }
      if (zone === 'sub_dhaka' && typeof ratesObj.subDhaka === 'number' && ratesObj.subDhaka >= 0) {
        return ratesObj.subDhaka;
      }
      if (zone === 'outside_dhaka' && typeof ratesObj.outsideDhaka === 'number' && ratesObj.outsideDhaka >= 0) {
        return ratesObj.outsideDhaka;
      }
    }
    return defaultRate;
  });

  return Math.max(...rates);
}

export function getThanasForDistrict(identifier: string) {
  const district = getDistrictByNameOrId(identifier);
  if (!district) return [];

  const thanas = geo.getThanasByDistrict(district.id);
  if (thanas && thanas.length > 0) {
    return thanas.map((t) => ({
      id: t.id,
      name: t.name,
      bnName: t.nameBn,
    }));
  }

  const upazilas = geo.getUpazilasByDistrict(district.id);
  return upazilas.map((u) => ({
    id: u.id,
    name: u.name,
    bnName: u.nameBn,
  }));
}
