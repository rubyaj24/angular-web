export interface SizeTier {
  size: number;
  price: number[];
}

export interface RuffianStyleData {
  price?: number[];
  discount?: number;
  item_tier?: number[];
  size_tier?: SizeTier[];
  additional_charge?: Record<string, AdditionalChargeData>;
}

export interface AdditionalChargeData {
  price?: number;
  percentage?: number;
  size_tier?: number[];
  over?: number;
  every?: number;
}

export interface FlatPrice {
  price: number | number[];
  size_tier?: number[];
}

export interface RuffianData {
  rui: Record<string, RuffianStyleData>;
  additional_charge?: Record<string, AdditionalChargeData>;
}

export interface PricingData {
  data: {
    embroidered_specials: RuffianData;
  };
}