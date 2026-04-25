import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { PricingData, RuffianStyleData, SizeTier } from '../models/pricing.model';

@Injectable({
  providedIn: 'root'
})
export class PricingService {
  private http = inject(HttpClient);

  private _rawData = signal<PricingData | null>(null);
  private _editableData = signal<any>(null);

  readonly rawData = this._rawData.asReadonly();
  readonly editableData = this._editableData.asReadonly();

  loadPricingData(): void {
    console.log('Loading pricing data...');
    this.http.get<PricingData>('/assets/pricing.json').subscribe({
      next: (data) => {
        console.log('Data loaded:', Object.keys(data.data.embroidered_specials.rui));
        this._rawData.set(data);
        this._editableData.set(JSON.parse(JSON.stringify(data)));
      },
      error: (err) => console.error('Failed to load pricing data:', err)
    });
  }

  getAllStyleKeys(): string[] {
    const data = this._editableData();
    return data?.data?.embroidered_specials?.rui ? Object.keys(data.data.embroidered_specials.rui) : [];
  }

  getStyleData(styleKey: string): RuffianStyleData | null {
    const data = this._editableData();
    return data?.data?.embroidered_specials?.rui?.[styleKey] || null;
  }

  getItemTiers(styleKey: string): number[] {
    const data = this.getStyleData(styleKey);
    return data?.item_tier || [];
  }

  getPrices(styleKey: string): (number | string)[] {
    const style = this.getStyleData(styleKey);
    if (!style) return [];
    
    // If has direct price array, use it
    if (style.price && Array.isArray(style.price)) {
      return style.price;
    }
    
    // If has size_tier, use first size's prices
    if (style.size_tier && style.size_tier.length > 0) {
      return style.size_tier[0].price || [];
    }
    
    return [];
  }

getDiscount(styleKey: string): number {
    const style = this.getStyleData(styleKey);
    return style?.discount || 0;
  }

  updatePriceForStyle(styleKey: string, index: number, value: number): void {
    this._editableData.update(data => {
      if (!data) return data;
      const style = data.data?.embroidered_specials?.rui?.[styleKey];
      
      if (style?.price && style.price[index] !== undefined) {
        style.price[index] = value;
      } else if (style?.size_tier?.[0]?.price) {
        style.size_tier[0].price[index] = value;
      }
      return data;
    });
  }

  updateDiscountForStyle(styleKey: string, value: number): void {
    this._editableData.update(data => {
      if (!data) return data;
      const style = data.data?.embroidered_specials?.rui?.[styleKey];
      if (style) {
        style.discount = value;
      }
      return data;
    });
  }

  addQuantityColumn(styleKey: string): void {
    this._editableData.update(data => {
      if (!data) return data;
      const style = data.data?.embroidered_specials?.rui?.[styleKey];
      if (style && style.item_tier && style.price) {
        const qty = (style.item_tier.length + 1) * 2;
        style.item_tier.push(qty);
        style.price.push(0);
      }
      return data;
    });
  }

  removeQuantityColumn(styleKey: string, index: number): void {
    this._editableData.update(data => {
      if (!data) return data;
      const style = data.data?.embroidered_specials?.rui?.[styleKey];
      if (style?.item_tier && style?.price) {
        style.item_tier.splice(index, 1);
        style.price.splice(index, 1);
      }
      return data;
    });
  }

  getAdditionalChargesWithValues(styleKey: string): { key: string; value: number; displayValues: number[]; type: 'price' | 'percentage' }[] {
    const style = this.getStyleData(styleKey);
    const charges = style?.additional_charge;
    if (!charges) return [];
    
    return Object.entries(charges)
      .filter(([key]) => key !== 'size')
      .map(([key, value]: [string, any]) => {
        let type: 'price' | 'percentage' = 'price';
        let displayValues: number[] = [];
        let finalValue = 0;
        
        if (value?.percentage !== undefined) {
          type = 'percentage';
          if (Array.isArray(value.percentage)) {
            displayValues = value.percentage.filter((v: any) => typeof v === 'number');
            finalValue = displayValues[0] || 0;
          } else if (typeof value.percentage === 'number') {
            displayValues = [value.percentage];
            finalValue = value.percentage;
          }
        } else if (value?.price !== undefined) {
          type = 'price';
          if (Array.isArray(value.price)) {
            displayValues = value.price.filter((v: any) => typeof v === 'number');
            finalValue = displayValues[0] || 0;
          } else if (typeof value.price === 'number') {
            displayValues = [value.price];
            finalValue = value.price;
          }
        }
        
        return { key, value: finalValue, displayValues, type };
      });
  }

  updateAdditionalCharge(styleKey: string, chargeKey: string, type: 'price' | 'percentage', value: number): void {
    this._editableData.update(data => {
      if (!data) return data;
      const style = data.data?.embroidered_specials?.rui?.[styleKey];
      if (!style?.additional_charge) return data;
      
      const charge = style.additional_charge[chargeKey];
      if (charge) {
        if (type === 'price') {
          charge.price = value;
        } else {
          charge.percentage = value;
        }
      }
      return data;
    });
  }

  exportData(): any {
    return this._editableData();
  }
}