export type CarStatus =
  | 'pending'
  | 'available'
  | 'reserved'
  | 'sold'
  | 'maintenance'
  | 'hidden';

export type FuelType = 'petrol' | 'diesel' | 'hybrid' | 'electric';
export type TransmissionType = 'auto' | 'manual' | 'cvt';
export type BodyType = 'sedan' | 'suv' | 'hatchback' | 'coupe' | 'pickup' | 'van' | 'other';

export interface CarListItem {
  id: string;
  internalCode: string;
  title: string;
  make: string;
  model: string;
  year: number;
  mileage: number;
  cashPrice: number;
  currency: string;
  monthlyInstallment: number | null;
  cover: string | null;
  status: CarStatus;
  fuelType: FuelType;
  transmission: TransmissionType;
}

export interface CarFilters {
  make?: string;
  model?: string;
  yearMin?: number;
  yearMax?: number;
  priceMin?: number;
  priceMax?: number;
  fuel?: FuelType;
  transmission?: TransmissionType;
  status?: CarStatus;
  search?: string;
  page?: number;
  limit?: number;
}
