import { Component, inject, signal, computed, effect, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PricingService } from '../../services/pricing.service';

@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="pricing-app">
      <aside class="sidebar">
        <div class="sidebar-title">Ruffian Embroidery Pricing</div>
        <nav class="category-nav">
          @for (cat of categories(); track cat) {
            <button class="cat-btn" [class.active]="isCategorySelected(cat)" (click)="selectCategory(cat)">
              {{ formatLabel(cat) }}
            </button>
          }
        </nav>
      </aside>

      <main class="main-content">
        <header class="header">
          <h1>{{ formatLabel(selectedCategory()) }}</h1>
          <button (click)="exportData()" class="export-btn">Export JSON</button>
        </header>

        @if (currentQuantities().length > 0) {
          <section class="pricing-table-section">
            <div class="table-controls">
              <button class="add-col-btn" (click)="addColumn()">+ ADD COLUMN</button>
              <div class="scroll-controls">
                <button class="scroll-btn" (click)="scrollTable('left')" title="Scroll left">
                  <span class="icon">◀</span>
                </button>
                <button class="scroll-btn" (click)="scrollTable('right')" title="Scroll right">
                  <span class="icon">▶</span>
                </button>
              </div>
            </div>
            <div class="table-container" #tableContainer>
              <div class="table-header">
                <div class="corner-cell"></div>
                @for (qty of currentQuantities(); track qty; let i = $index) {
                  <div class="qty-header">
                    <span>{{ qty }}</span>
                    <button class="remove-btn" (click)="removeColumn(i)">×</button>
                  </div>
                }
              </div>
              <div class="table-row">
                <div class="label-col">Price</div>
                @for (price of currentPrices(); track $index) {
                  <div class="value-col">
                    <input type="number" [value]="price" (input)="updatePrice($index, $any($event.target).value)" step="0.01" />
                  </div>
                }
              </div>
            </div>
            <div class="discount-row">
              <div class="discount-label">Discount *</div>
              <div class="discount-input-wrap">
                <input type="number" [value]="currentDiscount()" (input)="updateDiscount($any($event.target).value)" step="0.1" />
              </div>
            </div>
          </section>
        }

        <section class="collapsible-sections">
          <div class="section">
            <button class="section-header" (click)="toggleSection('inserts')">
              <span>INSERTS</span>
              <span>{{ expandedSections().has('inserts') ? '−' : '+' }}</span>
            </button>
            @if (expandedSections().has('inserts')) {
              <div class="section-body"><p>Inserts pricing</p></div>
            }
          </div>
          <div class="section">
            <button class="section-header" (click)="toggleSection('fr')">
              <span>FR</span>
              <span>{{ expandedSections().has('fr') ? '−' : '+' }}</span>
            </button>
            @if (expandedSections().has('fr')) {
              <div class="section-body"><p>FR pricing</p></div>
            }
          </div>
          <div class="section">
            <button class="section-header" (click)="toggleSection('additional')">
              <span>ADDITIONAL CHARGE</span>
              <span>{{ expandedSections().has('additional') ? '−' : '+' }}</span>
            </button>
            @if (expandedSections().has('additional')) {
              <div class="section-body">
                @for (charge of additionalCharges(); track charge.key) {
                  <div class="charge-row">
                    <label>{{ formatLabel(charge.key) }} *</label>
                    @if (charge.displayValues.length > 1) {
                      <select class="charge-select" (change)="updateCharge(charge.key, charge.type, $any($event.target).value)">
                        @for (val of charge.displayValues; track val) {
                          <option [value]="val">{{ val }}</option>
                        }
                      </select>
                    } @else {
                      <input type="number" [value]="charge.value" 
                        (input)="updateCharge(charge.key, charge.type, $any($event.target).value)"
                        [step]="charge.type === 'percentage' ? '1' : '0.01'" />
                    }
                  </div>
                }
              </div>
            }
          </div>
        </section>

        @if (showExportedJson()) {
          <section class="export-modal">
            <div class="modal-overlay" (click)="closeExport()"></div>
            <div class="modal-content">
              <h3>Exported JSON</h3>
              <pre>{{ showExportedJson() }}</pre>
              <button (click)="closeExport()" class="close-btn">Close</button>
            </div>
          </section>
        }
      </main>
    </div>
  `,
  styles: [`
    :host { display: block; height: 100vh; }
    .pricing-app { display: flex; height: 100vh; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    .sidebar { width: 220px; background: #1e293b; min-height: 100vh; }
    .sidebar-title { padding: 1rem; font-size: 1rem; font-weight: 600; border-bottom: 1px solid #334155; }
    .category-nav { display: flex; flex-direction: column; padding: 0.5rem; gap: 0.125rem; }
    .cat-btn { padding: 0.5rem 0.75rem; background: transparent; border: none; color: #94a3b8; text-align: left; cursor: pointer; border-radius: 4px; font-size: 0.8125rem; transition: all 0.15s; }
    .cat-btn:hover { background: #334155; color: white; }
    .cat-btn.active { background: #3b82f6; color: white; }
    .main-content { flex: 1; display: flex; flex-direction: column; background: #f1f5f9; overflow: auto; }
    .header { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.5rem; background: white; border-bottom: 1px solid #e2e8f0; box-shadow: 0 1px 2px rgba(0,0,0,0.05); }
    .header h1 { font-size: 1.125rem; font-weight: 600; margin: 0; text-transform: uppercase; color: #1e293b; }
    .export-btn { padding: 0.5rem 1rem; background: #3b82f6; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.8125rem; }
    .export-btn:hover { background: #2563eb; }
.pricing-table-section { padding: 1.5rem; }
    .table-controls { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; gap: 1rem; }
    .add-col-btn { padding: 0.5rem 0.75rem; background: #3b82f6; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.8125rem; font-weight: 600; display: flex; align-items: center; gap: 0.25rem; }
    .add-col-btn:hover { background: #2563eb; }
    .add-col-btn .icon { font-size: 14px; }
    .scroll-controls { display: flex; gap: 0.25rem; margin-left: auto; }
    .scroll-btn { width: 32px; height: 32px; background: white; border: 1px solid #cbd5e1; border-radius: 4px; cursor: pointer; display: flex; align-items: center; justify-content: center; padding: 0; }
    .scroll-btn:hover { background: #f1f5f9; border-color: #94a3b8; }
    .scroll-btn .icon { font-size: 14px; color: #475569; }
    .table-container { display: block; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); border: 1px solid #e2e8f0; background: white; overflow-x: auto; scroll-behavior: smooth; -webkit-overflow-scrolling: touch; }
    .table-wrapper { display: inline-block; min-width: 100%; }
    .discount-row { display: flex; align-items: stretch; border-top: 2px solid #e2e8f0; background: #f8fafc; min-width: max-content; }
    .discount-label { flex: 0 0 100px; padding: 0.75rem 0.5rem; font-weight: 600; font-size: 0.8125rem; display: flex; align-items: center; color: #1e293b; border-right: 1px solid #e2e8f0; }
    .discount-input-wrap { flex: 1; padding: 0.5rem; }
    .discount-input-wrap input { width: 100%; max-width: 150px; padding: 0.375rem 0.5rem; border: 1px solid #cbd5e1; border-radius: 4px; font-size: 0.8125rem; background: white; box-sizing: border-box; }
    .discount-input-wrap input:focus { outline: none; border-color: #3b82f6; box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1); }
    .table-header { display: flex; background: #1e293b; color: white; font-weight: 600; font-size: 0.75rem; min-height: 48px; align-items: stretch; min-width: max-content; }
    .table-header { display: flex; background: #1e293b; color: white; font-weight: 600; font-size: 0.75rem; min-height: 48px; align-items: stretch; }
    .corner-cell { flex: 0 0 100px; display: flex; align-items: center; padding: 0 0.5rem; border-right: 1px solid #475569; }
    .qty-header { flex: 1; min-width: 80px; padding: 0.5rem; text-align: center; border-right: 1px solid #475569; position: relative; display: flex; align-items: center; justify-content: center; }
    .qty-header:last-child { border-right: none; }
    .qty-header .remove-btn { position: absolute; top: 2px; right: 4px; background: none; border: none; color: #94a3b8; cursor: pointer; font-size: 1rem; opacity: 0; }
    .qty-header:hover .remove-btn { opacity: 1; }
    .table-row { display: flex; border-bottom: 1px solid #e2e8f0; min-height: 44px; align-items: stretch; }
    .table-row:last-child { border-bottom: none; }
    .label-col { flex: 0 0 100px; padding: 0.75rem 0.5rem; font-weight: 500; font-size: 0.8125rem; display: flex; align-items: center; background: #f8fafc; border-right: 1px solid #e2e8f0; }
    .value-col { flex: 1; min-width: 80px; padding: 0.5rem; border-left: 1px solid #e2e8f0; }
    .value-col input { width: 100%; padding: 0.375rem 0.5rem; border: 1px solid #cbd5e1; border-radius: 4px; font-size: 0.8125rem; text-align: center; background: white; box-sizing: border-box; }
    .value-col input:focus { outline: none; border-color: #3b82f6; box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1); }
    .collapsible-sections { padding: 0 1.5rem 1.5rem; display: flex; flex-direction: column; gap: 0.5rem; }
    .section { background: white; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); overflow: hidden; }
    .section-header { width: 100%; display: flex; justify-content: space-between; padding: 0.75rem 1rem; background: #1e293b; color: white; border: none; cursor: pointer; font-weight: 600; font-size: 0.8125rem; box-sizing: border-box; }
    .section-header:hover { background: #334155; }
    .section-body { padding: 1rem; border-top: 1px solid #e2e8f0; }
    .section-body p { margin: 0; color: #64748b; }
    .charge-row { display: flex; align-items: center; gap: 1rem; margin-bottom: 0.75rem; }
    .charge-row:last-child { margin-bottom: 0; }
    .charge-row label { flex: 0 0 180px; font-weight: 500; font-size: 0.8125rem; }
    .charge-row input { flex: 1; padding: 0.5rem; border: 1px solid #cbd5e1; border-radius: 4px; font-size: 0.8125rem; max-width: 120px; background: white; box-sizing: border-box; }
    .charge-row input:focus { outline: none; border-color: #3b82f6; box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1); }
    .charge-row .charge-select { flex: 1; padding: 0.5rem; border: 1px solid #cbd5e1; border-radius: 4px; font-size: 0.8125rem; max-width: 120px; background: white; box-sizing: border-box; }
    .export-modal { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .export-modal .modal-overlay { position: absolute; inset: 0; background: rgba(0,0,0,0.5); }
    .export-modal .modal-content { position: relative; background: white; padding: 1.5rem; border-radius: 8px; max-width: 800px; width: 90%; max-height: 80vh; overflow: auto; }
    .export-modal .modal-content pre { background: #1e293b; color: #e2e8f0; padding: 1rem; border-radius: 4px; overflow: auto; font-size: 0.75rem; max-height: 500px; }
    .close-btn { margin-top: 1rem; padding: 0.5rem 1rem; background: #3b82f6; color: white; border: none; border-radius: 4px; cursor: pointer; }
  `]
})
export class PricingComponent {
  pricingService = inject(PricingService);
  showExportedJson = signal('');
  selectedCategoryKey = signal('default');
  expandedSections = signal<Set<string>>(new Set(['additional']));
  @ViewChild('tableContainer') tableContainer!: ElementRef;
  
  private _quantities = signal<number[]>([]);
  private _prices = signal<(number | string)[]>([]);
  private _discount = signal<number>(0);

  categories = computed(() => this.pricingService.getAllStyleKeys());
  selectedCategory = computed(() => this.selectedCategoryKey());
  currentQuantities = computed(() => this._quantities());
  currentPrices = computed(() => this._prices());
  currentDiscount = computed(() => this._discount());
  currentStyleData = computed(() => this.pricingService.getStyleData(this.selectedCategoryKey()));
  additionalCharges = computed(() => this.pricingService.getAdditionalChargesWithValues(this.selectedCategoryKey()));

  constructor() {
    this.pricingService.loadPricingData();
    effect(() => {
      const cat = this.selectedCategoryKey();
      this.loadCategoryData(cat);
    });
  }

  private loadCategoryData(cat: string): void {
    this._quantities.set([...this.pricingService.getItemTiers(cat)]);
    this._prices.set([...this.pricingService.getPrices(cat)]);
    this._discount.set(this.pricingService.getDiscount(cat));
  }

  isCategorySelected(cat: string): boolean { return this.selectedCategoryKey() === cat; }
  formatLabel(key: string): string { return key.replace(/_/g, ' ').toUpperCase(); }
  selectCategory(cat: string): void { this.selectedCategoryKey.set(cat); }
  toggleSection(section: string): void {
    this.expandedSections.update(s => {
      const newSet = new Set(s);
      newSet.has(section) ? newSet.delete(section) : newSet.add(section);
      return newSet;
    });
  }

  updatePrice(index: number, value: string): void {
    const num = parseFloat(value);
    if (!isNaN(num)) {
      this.pricingService.updatePriceForStyle(this.selectedCategoryKey(), index, num);
      this._prices.update(p => { const n = [...p]; n[index] = num; return n; });
    }
  }

  updateDiscount(value: string): void {
    const num = parseFloat(value);
    if (!isNaN(num)) {
      this.pricingService.updateDiscountForStyle(this.selectedCategoryKey(), num);
      this._discount.set(num);
    }
  }

  addColumn(): void {
    this.pricingService.addQuantityColumn(this.selectedCategoryKey());
    this.loadCategoryData(this.selectedCategoryKey());
  }

  removeColumn(index: number): void {
    this.pricingService.removeQuantityColumn(this.selectedCategoryKey(), index);
    this.loadCategoryData(this.selectedCategoryKey());
  }

  updateCharge(key: string, type: 'price' | 'percentage', value: string): void {
    const num = parseFloat(value);
    if (!isNaN(num)) {
      this.pricingService.updateAdditionalCharge(this.selectedCategoryKey(), key, type, num);
    }
  }

  exportData(): void {
    const data = this.pricingService.exportData();
    if (data) this.showExportedJson.set(JSON.stringify(data, null, 2));
  }

  closeExport(): void { this.showExportedJson.set(''); }

  scrollTable(direction: 'left' | 'right'): void {
    if (this.tableContainer?.nativeElement) {
      const el = this.tableContainer.nativeElement;
      const scrollAmount = 200;
      el.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  }
}