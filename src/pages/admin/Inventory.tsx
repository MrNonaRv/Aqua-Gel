import { useState } from 'react';
import { useStore } from '../../lib/store';
import { Package, Plus } from 'lucide-react';
import { formatCurrency } from '../../lib/format';

export default function Inventory() {
  const { inventory, setInventory, stockLog, setStockLog } = useStore();

  const [slimPrice, setSlimPrice] = useState(inventory.priceSlim.toString());
  const [roundPrice, setRoundPrice] = useState(inventory.priceRound.toString());

  // Slim Gallons Promotional Discount State
  const [slimDiscountType, setSlimDiscountType] = useState<'percentage' | 'flat'>(inventory.discountSlimType || 'percentage');
  const [slimDiscountVal, setSlimDiscountVal] = useState<string>(() => {
    if (inventory.discountSlimValue !== undefined) {
      return inventory.discountSlimValue.toString();
    }
    if (inventory.discountSlim && inventory.priceSlim > inventory.discountSlim) {
      if (inventory.discountSlimType === 'flat') {
        return (inventory.priceSlim - inventory.discountSlim).toFixed(2);
      }
      const pct = Math.round(((inventory.priceSlim - inventory.discountSlim) / inventory.priceSlim) * 100);
      return pct.toString();
    }
    return '';
  });
  const [slimDiscountExp, setSlimDiscountExp] = useState(
    inventory.discountSlimValidUntil ? new Date(inventory.discountSlimValidUntil).toISOString().split('T')[0] : ''
  );

  // Round Gallons Promotional Discount State
  const [roundDiscountType, setRoundDiscountType] = useState<'percentage' | 'flat'>(inventory.discountRoundType || 'percentage');
  const [roundDiscountVal, setRoundDiscountVal] = useState<string>(() => {
    if (inventory.discountRoundValue !== undefined) {
      return inventory.discountRoundValue.toString();
    }
    if (inventory.discountRound && inventory.priceRound > inventory.discountRound) {
      if (inventory.discountRoundType === 'flat') {
        return (inventory.priceRound - inventory.discountRound).toFixed(2);
      }
      const pct = Math.round(((inventory.priceRound - inventory.discountRound) / inventory.priceRound) * 100);
      return pct.toString();
    }
    return '';
  });
  const [roundDiscountExp, setRoundDiscountExp] = useState(
    inventory.discountRoundValidUntil ? new Date(inventory.discountRoundValidUntil).toISOString().split('T')[0] : ''
  );

  // Live Calculations for Slim Gallons
  const slimBase = parseFloat(slimPrice) || inventory.priceSlim;
  const numSlimDiscount = parseFloat(slimDiscountVal) || 0;
  const slimDiscountAmount = numSlimDiscount > 0
    ? slimDiscountType === 'percentage'
      ? slimBase * (numSlimDiscount / 100)
      : Math.min(slimBase, numSlimDiscount)
    : 0;
  const slimFinalPrice = Number(Math.max(0, slimBase - slimDiscountAmount).toFixed(2));

  // Live Calculations for Round Gallons
  const roundBase = parseFloat(roundPrice) || inventory.priceRound;
  const numRoundDiscount = parseFloat(roundDiscountVal) || 0;
  const roundDiscountAmount = numRoundDiscount > 0
    ? roundDiscountType === 'percentage'
      ? roundBase * (numRoundDiscount / 100)
      : Math.min(roundBase, numRoundDiscount)
    : 0;
  const roundFinalPrice = Number(Math.max(0, roundBase - roundDiscountAmount).toFixed(2));

  const [slimAdd, setSlimAdd] = useState('');
  const [roundAdd, setRoundAdd] = useState('');

  const [alert, setAlert] = useState<{ msg: string, type: 'success' | 'error' } | null>(null);

  const showAlert = (msg: string, type: 'success' | 'error' = 'success') => {
    setAlert({ msg, type });
    setTimeout(() => setAlert(null), 3000);
  };

  const logAction = (msg: string) => {
    const newLog = [{ msg, time: Date.now() }, ...stockLog];
    setStockLog(newLog.slice(0, 20)); // Keep last 20
  };

  const addStock = (type: 'slim' | 'round') => {
    const qty = parseInt(type === 'slim' ? slimAdd : roundAdd);
    if (!qty || qty <= 0 || isNaN(qty)) return;

    setInventory({ ...inventory, [type]: inventory[type] + qty });
    logAction(`Added ${qty} ${type} gallons. New stock: ${inventory[type] + qty}`);
    showAlert('Stock updated successfully!');
    if (type === 'slim') setSlimAdd(''); else setRoundAdd('');
  };

  const setStock = (type: 'slim' | 'round') => {
    const qty = parseInt(type === 'slim' ? slimAdd : roundAdd);
    if (isNaN(qty) || qty < 0) return;

    setInventory({ ...inventory, [type]: qty });
    logAction(`Set ${type} gallon stock to ${qty}`);
    showAlert('Stock updated!');
    if (type === 'slim') setSlimAdd(''); else setRoundAdd('');
  };

  const savePricing = () => {
    const slim = parseFloat(slimPrice);
    const round = parseFloat(roundPrice);
    if (!slim || !round || slim <= 0 || round <= 0) return;

    const discountS = numSlimDiscount > 0 ? slimFinalPrice : undefined;
    const discountSExp = (numSlimDiscount > 0 && slimDiscountExp) ? new Date(slimDiscountExp + 'T23:59:59').getTime() : undefined;
    const discountR = numRoundDiscount > 0 ? roundFinalPrice : undefined;
    const discountRExp = (numRoundDiscount > 0 && roundDiscountExp) ? new Date(roundDiscountExp + 'T23:59:59').getTime() : undefined;

    setInventory({
      ...inventory,
      priceSlim: slim,
      priceRound: round,
      discountSlim: discountS,
      discountSlimType: numSlimDiscount > 0 ? slimDiscountType : undefined,
      discountSlimValue: numSlimDiscount > 0 ? numSlimDiscount : undefined,
      discountSlimValidUntil: discountSExp,
      discountRound: discountR,
      discountRoundType: numRoundDiscount > 0 ? roundDiscountType : undefined,
      discountRoundValue: numRoundDiscount > 0 ? numRoundDiscount : undefined,
      discountRoundValidUntil: discountRExp
    });
    logAction(`Updated pricing & promotional discounts`);
    showAlert('Pricing and promotional discounts saved!');
  };

  const maxSlim = 100;
  const maxRound = 80;
  const slimPct = Math.min(100, (inventory.slim / maxSlim) * 100);
  const roundPct = Math.min(100, (inventory.round / maxRound) * 100);
  const slimColor = inventory.slim < 10 ? 'bg-brand-red' : inventory.slim < 20 ? 'bg-brand-amber' : 'bg-brand-blue';
  const roundColor = inventory.round < 10 ? 'bg-brand-red' : inventory.round < 20 ? 'bg-brand-amber' : 'bg-brand-teal';

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6 flex justify-between items-end">
        <div>
          <h1 className="font-heading text-3xl font-bold mb-1">Inventory</h1>
          <p className="text-brand-gray">Manage gallon stock and pricing</p>
        </div>
      </div>

      {alert && (
        <div className={`px-4 py-3 rounded-xl mb-6 text-sm font-medium ${alert.type === 'success' ? 'bg-brand-green-light text-brand-green border border-[#a5d6a7]' : 'bg-brand-red-light text-brand-red border border-[#ffcdd2]'}`}>
          {alert.msg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="card !mb-0 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl">🔵</span>
            <div>
              <div className="font-heading text-xl font-bold">Slim Gallons</div>
              <div className="text-sm text-brand-gray">₱{formatCurrency(inventory.priceSlim)} per gallon</div>
            </div>
          </div>

          <div className={`font-heading text-6xl font-extrabold mb-4 leading-none ${inventory.slim < 10 ? 'text-brand-red' : inventory.slim < 20 ? 'text-brand-amber' : 'text-brand-blue'}`}>
            {inventory.slim}
          </div>

          <div className="h-3 bg-brand-gray-light rounded-full overflow-hidden mb-2">
            <div className={`h-full rounded-full transition-all duration-300 ${slimColor}`} style={{ width: `${slimPct}%` }} />
          </div>
          <div className="text-xs text-brand-gray mb-6">
            {inventory.slim} / {maxSlim} gallons in stock
          </div>

          {inventory.slim < 10 && (
            <div className="bg-brand-red-light text-brand-red px-3 py-2 rounded-lg text-xs font-semibold mb-4">
              ⚠️ Low stock! Restock soon.
            </div>
          )}

          <div className="mt-auto flex gap-2">
            <input
              type="number"
              className="form-control w-24 text-center py-2"
              placeholder="Qty"
              min="0"
              value={slimAdd}
              onChange={e => setSlimAdd(e.target.value)}
            />
            <button className="btn btn-primary btn-sm flex-1" onClick={() => addStock('slim')}><Plus size={16} /> Add</button>
            <button className="btn btn-secondary btn-sm flex-1" onClick={() => setStock('slim')}>Set Exact</button>
          </div>
        </div>

        <div className="card !mb-0 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl">🟢</span>
            <div>
              <div className="font-heading text-xl font-bold">Round Gallons</div>
              <div className="text-sm text-brand-gray">₱{formatCurrency(inventory.priceRound)} per gallon</div>
            </div>
          </div>

          <div className={`font-heading text-6xl font-extrabold mb-4 leading-none ${inventory.round < 10 ? 'text-brand-red' : inventory.round < 20 ? 'text-brand-amber' : 'text-brand-teal'}`}>
            {inventory.round}
          </div>

          <div className="h-3 bg-brand-gray-light rounded-full overflow-hidden mb-2">
            <div className={`h-full rounded-full transition-all duration-300 ${roundColor}`} style={{ width: `${roundPct}%` }} />
          </div>
          <div className="text-xs text-brand-gray mb-6">
            {inventory.round} / {maxRound} gallons in stock
          </div>

          {inventory.round < 10 && (
            <div className="bg-brand-red-light text-brand-red px-3 py-2 rounded-lg text-xs font-semibold mb-4">
              ⚠️ Low stock! Restock soon.
            </div>
          )}

          <div className="mt-auto flex gap-2">
            <input
              type="number"
              className="form-control w-24 text-center py-2"
              placeholder="Qty"
              min="0"
              value={roundAdd}
              onChange={e => setRoundAdd(e.target.value)}
            />
            <button className="btn btn-primary btn-sm flex-1" onClick={() => addStock('round')}><Plus size={16} /> Add</button>
            <button className="btn btn-secondary btn-sm flex-1" onClick={() => setStock('round')}>Set Exact</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col gap-6">
          <div className="card !mb-0">
            <h2 className="card-title mb-6 flex items-center gap-2"><Package size={20} className="text-brand-blue" /> Base Pricing</h2>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="form-group !mb-0">
                <label className="text-xs">Slim Gallon Price (₱)</label>
                <input type="number" className="form-control py-1.5" min="1" value={slimPrice} onChange={e => setSlimPrice(e.target.value)} />
              </div>
              <div className="form-group !mb-0">
                <label className="text-xs">Round Gallon Price (₱)</label>
                <input type="number" className="form-control py-1.5" min="1" value={roundPrice} onChange={e => setRoundPrice(e.target.value)} />
              </div>
            </div>

            <button className="btn btn-primary w-full" onClick={savePricing}>Save Pricing</button>
          </div>

          <div className="card !mb-0">
            <h2 className="card-title mb-4 flex items-center gap-2">Promotional Discounts</h2>
            <p className="text-xs text-brand-gray mb-6">
              Discounts will be visible to customers until their exact expiration date. You can also manually remove them at any time to end promotions early.
            </p>

            <div className="space-y-5 mb-6">
              {/* Slim Gallons Promotional Discount */}
              <div className="p-4 bg-brand-gray-light rounded-2xl border border-brand-border">
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🔵</span>
                    <h3 className="font-bold text-brand-dark">Slim Gallons</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSlimDiscountVal('');
                      setSlimDiscountExp('');
                    }}
                    className="text-xs font-semibold text-brand-red hover:underline"
                  >
                    Remove Discount
                  </button>
                </div>

                {/* Custom Discount Block (matching Image 1) */}
                <div className="p-3.5 bg-white rounded-2xl border border-slate-200 shadow-xs mb-3">
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Custom Discount</label>
                    <div className="inline-flex rounded-lg border border-slate-300 p-0.5 bg-slate-50">
                      <button
                        type="button"
                        onClick={() => setSlimDiscountType('percentage')}
                        className={`px-2.5 py-1 text-xs font-bold rounded-md transition-all ${slimDiscountType === 'percentage' ? 'bg-brand-blue text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                      >
                        % Percent
                      </button>
                      <button
                        type="button"
                        onClick={() => setSlimDiscountType('flat')}
                        className={`px-2.5 py-1 text-xs font-bold rounded-md transition-all ${slimDiscountType === 'flat' ? 'bg-brand-blue text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                      >
                        ₱ Flat
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-2 items-center mb-3">
                    <input
                      type="number"
                      min="0"
                      step={slimDiscountType === 'percentage' ? '1' : '0.5'}
                      max={slimDiscountType === 'percentage' ? '100' : slimBase}
                      placeholder={slimDiscountType === 'percentage' ? 'e.g. 5 (for 5%)' : 'e.g. 5 (for ₱5)'}
                      className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 bg-white outline-none focus:border-brand-blue"
                      value={slimDiscountVal}
                      onChange={e => setSlimDiscountVal(e.target.value)}
                    />
                    {slimDiscountVal && parseFloat(slimDiscountVal) > 0 && (
                      <button
                        type="button"
                        onClick={() => setSlimDiscountVal('')}
                        className="text-xs font-bold text-red-500 hover:text-red-700 px-2 py-1"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  <div className="space-y-1.5 text-xs font-bold text-slate-700 pt-1 border-t border-slate-100">
                    <div className="flex justify-between">
                      <span>Subtotal:</span>
                      <span>₱{formatCurrency(slimBase)}</span>
                    </div>
                    {slimDiscountAmount > 0 && (
                      <div className="flex justify-between text-brand-green font-bold">
                        <span>Discount:</span>
                        <span>-₱{formatCurrency(slimDiscountAmount)} {slimDiscountType === 'percentage' ? `(${slimDiscountVal}%)` : ''}</span>
                      </div>
                    )}
                    <div className="flex justify-between pt-1 border-t border-slate-200 text-sm font-black text-slate-900">
                      <span>Updated Total:</span>
                      <span className={slimDiscountAmount > 0 ? 'text-[#0a6ed1]' : ''}>₱{formatCurrency(slimFinalPrice)}</span>
                    </div>
                  </div>
                </div>

                <div className="form-group !mb-0">
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Valid Until</label>
                  <input 
                    type="date" 
                    className="form-control py-1.5 w-full text-xs" 
                    min={new Date().toISOString().split('T')[0]} 
                    value={slimDiscountExp} 
                    onChange={e => setSlimDiscountExp(e.target.value)} 
                  />
                </div>
              </div>

              {/* Round Gallons Promotional Discount */}
              <div className="p-4 bg-brand-gray-light rounded-2xl border border-brand-border">
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🟢</span>
                    <h3 className="font-bold text-brand-dark">Round Gallons</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setRoundDiscountVal('');
                      setRoundDiscountExp('');
                    }}
                    className="text-xs font-semibold text-brand-red hover:underline"
                  >
                    Remove Discount
                  </button>
                </div>

                {/* Custom Discount Block (matching Image 1) */}
                <div className="p-3.5 bg-white rounded-2xl border border-slate-200 shadow-xs mb-3">
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Custom Discount</label>
                    <div className="inline-flex rounded-lg border border-slate-300 p-0.5 bg-slate-50">
                      <button
                        type="button"
                        onClick={() => setRoundDiscountType('percentage')}
                        className={`px-2.5 py-1 text-xs font-bold rounded-md transition-all ${roundDiscountType === 'percentage' ? 'bg-brand-blue text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                      >
                        % Percent
                      </button>
                      <button
                        type="button"
                        onClick={() => setRoundDiscountType('flat')}
                        className={`px-2.5 py-1 text-xs font-bold rounded-md transition-all ${roundDiscountType === 'flat' ? 'bg-brand-blue text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                      >
                        ₱ Flat
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-2 items-center mb-3">
                    <input
                      type="number"
                      min="0"
                      step={roundDiscountType === 'percentage' ? '1' : '0.5'}
                      max={roundDiscountType === 'percentage' ? '100' : roundBase}
                      placeholder={roundDiscountType === 'percentage' ? 'e.g. 5 (for 5%)' : 'e.g. 5 (for ₱5)'}
                      className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 bg-white outline-none focus:border-brand-blue"
                      value={roundDiscountVal}
                      onChange={e => setRoundDiscountVal(e.target.value)}
                    />
                    {roundDiscountVal && parseFloat(roundDiscountVal) > 0 && (
                      <button
                        type="button"
                        onClick={() => setRoundDiscountVal('')}
                        className="text-xs font-bold text-red-500 hover:text-red-700 px-2 py-1"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  <div className="space-y-1.5 text-xs font-bold text-slate-700 pt-1 border-t border-slate-100">
                    <div className="flex justify-between">
                      <span>Subtotal:</span>
                      <span>₱{formatCurrency(roundBase)}</span>
                    </div>
                    {roundDiscountAmount > 0 && (
                      <div className="flex justify-between text-brand-green font-bold">
                        <span>Discount:</span>
                        <span>-₱{formatCurrency(roundDiscountAmount)} {roundDiscountType === 'percentage' ? `(${roundDiscountVal}%)` : ''}</span>
                      </div>
                    )}
                    <div className="flex justify-between pt-1 border-t border-slate-200 text-sm font-black text-slate-900">
                      <span>Updated Total:</span>
                      <span className={roundDiscountAmount > 0 ? 'text-[#0a6ed1]' : ''}>₱{formatCurrency(roundFinalPrice)}</span>
                    </div>
                  </div>
                </div>

                <div className="form-group !mb-0">
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Valid Until</label>
                  <input 
                    type="date" 
                    className="form-control py-1.5 w-full text-xs" 
                    min={new Date().toISOString().split('T')[0]} 
                    value={roundDiscountExp} 
                    onChange={e => setRoundDiscountExp(e.target.value)} 
                  />
                </div>
              </div>
            </div>

            <button className="btn btn-primary w-full font-bold shadow-md hover:shadow-lg transition-all" onClick={savePricing}>Save Discounts</button>
          </div>
        </div>

        <div className="card">
          <h2 className="card-title mb-4">Stock History</h2>
          <div className="space-y-0 max-h-48 overflow-y-auto pr-2">
            {stockLog.length > 0 ? stockLog.map((l, i) => (
              <div key={i} className="flex justify-between items-center py-3 border-b border-[#f0f3f8] text-sm last:border-0">
                <span className="font-medium">{l.msg}</span>
                <span className="text-xs text-brand-gray">
                  {new Date(l.time).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            )) : (
              <div className="text-brand-gray text-sm py-4 text-center">No adjustments recorded yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
