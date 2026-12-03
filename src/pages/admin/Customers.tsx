import { useState } from 'react';
import { useStore, Customer } from '../../lib/store';
import { Search, MapPin, Phone, User as UserIcon } from 'lucide-react';
import { formatCurrency } from '../../lib/format';

export default function Customers() {
  const { customers, setCustomers, orders, setOrders } = useStore();
  const [search, setSearch] = useState('');
  const [filterLoyal, setFilterLoyal] = useState(false);
  const [filterUnpaid, setFilterUnpaid] = useState(false);

  const [viewCust, setViewCust] = useState<Customer | null>(null);
  const [adjAmount, setAdjAmount] = useState('');
  const [viewReceiptUrl, setViewReceiptUrl] = useState<string | null>(null);
  const [assignPlanType, setAssignPlanType] = useState<'1-month' | '1-year'>('1-month');
  const [assignReceiptUrl, setAssignReceiptUrl] = useState('');

  const filtered = customers.filter(c => {
    if (search && !c.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterLoyal && !c.isLoyal) return false;
    if (filterUnpaid && c.unpaid <= 0) return false;
    return true;
  });

  const handleRecordPayment = () => {
    if (!viewCust) return;
    const amt = parseFloat(adjAmount);
    if (isNaN(amt)) return;
    const newUnpaid = Math.max(0, viewCust.unpaid - amt);
    const updated = { 
      ...viewCust, 
      unpaid: newUnpaid,
      ...(newUnpaid === 0 ? { paymentScreenshotUrl: undefined } : {})
    };
    setCustomers(customers.map(c => c.id === viewCust.id ? updated : c));
    setViewCust(updated);
    setAdjAmount('');
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold mb-1">Customers</h1>
        <p className="text-brand-gray">Manage customer records and track balances</p>
      </div>

      <div className="flex flex-wrap gap-4 items-center mb-6">
        <div className="relative flex-1 min-w-[250px] max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-gray" />
          <input 
            type="text" 
            className="form-control pl-9 w-full" 
            placeholder="Search customer name..." 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
          />
        </div>
        <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
          <input type="checkbox" checked={filterLoyal} onChange={e => setFilterLoyal(e.target.checked)} className="rounded border-brand-border text-brand-blue focus:ring-brand-blue" />
          Show Loyal/Regular Only
        </label>
        <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
          <input type="checkbox" checked={filterUnpaid} onChange={e => setFilterUnpaid(e.target.checked)} className="rounded border-brand-border text-brand-blue focus:ring-brand-blue" />
          With Unpaid Balance
        </label>
      </div>

      <div className="card !p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table-container">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Username</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Unpaid Balance</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? filtered.map(c => (
                <tr key={c.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      {c.profilePictureUrl ? (
                        <img src={c.profilePictureUrl} alt={c.name} className="w-10 h-10 rounded-full object-cover shrink-0 shadow-sm" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-brand-blue-light text-brand-blue flex items-center justify-center font-bold text-sm shrink-0">
                          {c.name[0]}
                        </div>
                      )}
                      <div>
                        <div className="font-bold flex items-center gap-1.5 flex-wrap">
                          <span>{c.name}</span>
                          {c.isLoyal && <span className="text-yellow-500" title="Loyal Customer">⭐</span>}
                          {c.paymentScreenshotUrl && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setViewReceiptUrl(c.paymentScreenshotUrl || null);
                              }}
                              className="text-[10px] bg-blue-100 hover:bg-blue-200 text-[#0a6ed1] font-bold px-1.5 py-0.5 rounded-full inline-flex items-center gap-0.5 transition-colors cursor-pointer"
                              title="Click to view submitted payment receipt"
                            >
                              🧾 Receipt
                            </button>
                          )}
                        </div>
                        {c.isLoyal ? (
                          <span className="badge badge-loyal text-[10px] mt-0.5">Loyal</span>
                        ) : (
                          <div className="text-[10px] text-brand-gray mt-0.5">{c.totalGallons} / 50 gallons</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="text-brand-gray">@{c.username}</td>
                  <td>{c.phone || '—'}</td>
                  <td className="text-brand-gray text-xs max-w-[200px] truncate" title={c.address}>{c.address}</td>
                  <td>
                    <div className="flex flex-col">
                      <strong className={c.unpaid > 0 ? 'text-brand-red' : 'text-brand-green'}>₱{formatCurrency(c.unpaid)}</strong>
                      {c.paymentScreenshotUrl && (
                        <span className="text-[10px] text-brand-blue font-semibold">Receipt Pending</span>
                      )}
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${c.isLoyal ? 'badge-loyal' : 'badge-delivered'}`}>
                      {c.isLoyal ? 'Regular' : 'Standard'}
                    </span>
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <button className="btn btn-secondary btn-sm" onClick={() => setViewCust(c)}>View</button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-brand-gray">
                    No customers found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {viewCust && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-lg w-full shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-4">
                {viewCust.profilePictureUrl ? (
                  <img src={viewCust.profilePictureUrl} alt={viewCust.name} className="w-16 h-16 rounded-full object-cover shadow-sm shrink-0" />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-brand-blue-light text-brand-blue flex items-center justify-center font-heading text-2xl font-bold shrink-0">
                    {viewCust.name[0]}
                  </div>
                )}
                <div>
                  <h3 className="font-heading text-xl font-bold mb-1">
                    {viewCust.name}
                  </h3>
                  <div className="text-sm text-brand-gray">@{viewCust.username}</div>
                </div>
              </div>
              <button className="text-xl text-brand-gray hover:text-brand-dark" onClick={() => { setViewCust(null); setAdjAmount(''); }}>×</button>
            </div>

            {(() => {
              const custOrders = orders.filter(o => o.customerId === viewCust.id).sort((a,b) => b.date - a.date);
              const totalSpent = custOrders.filter(o => o.paid).reduce((s,o) => s + o.total, 0);

              return (
                <>
                  <div className="grid grid-cols-2 gap-4 mb-5">
                    <div className="bg-brand-gray-light rounded-xl p-4">
                      <div className="text-xs text-brand-gray mb-1">Total Spent</div>
                      <div className="font-heading text-2xl font-bold text-brand-green">₱{formatCurrency(totalSpent)}</div>
                    </div>
                    <div className="bg-brand-gray-light rounded-xl p-4">
                      <div className="text-xs text-brand-gray mb-1">Unpaid Balance</div>
                      <div className={`font-heading text-2xl font-bold ${viewCust.unpaid > 0 ? 'text-brand-red' : 'text-brand-dark'}`}>
                        ₱{formatCurrency(viewCust.unpaid)}
                      </div>
                    </div>
                  </div>

                  {/* GCash Balance Payment Receipt Verification Card */}
                  {viewCust.paymentScreenshotUrl && (
                    <div className="mb-5 p-4 bg-blue-50 border border-blue-200 rounded-2xl shadow-xs">
                      <div className="flex items-center justify-between mb-2">
                        <div className="text-xs font-bold text-brand-blue uppercase tracking-wider flex items-center gap-1.5">
                          <span>🧾</span> GCash Payment Receipt Submitted
                        </div>
                        <button
                          type="button"
                          onClick={() => setViewReceiptUrl(viewCust.paymentScreenshotUrl || null)}
                          className="text-xs bg-white border border-blue-300 text-brand-blue hover:bg-blue-50 px-3 py-1 rounded-lg font-bold shadow-xs transition-colors"
                        >
                          View Receipt
                        </button>
                      </div>
                      <div className="text-xs text-brand-dark mb-3">
                        The customer attached a GCash payment receipt to settle their balance of <strong className="text-brand-red">₱{formatCurrency(viewCust.unpaid)}</strong>.
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const updated: Customer = { ...viewCust, unpaid: 0, paymentScreenshotUrl: undefined };
                            setCustomers(customers.map(c => c.id === viewCust.id ? updated : c));
                            setOrders(orders.map(o => (o.customerId === viewCust.id && !o.paid) ? { ...o, paid: true, paidDate: Date.now() } : o));
                            setViewCust(updated);
                          }}
                          className="btn btn-primary flex-1 text-xs py-2.5 bg-brand-green hover:bg-emerald-600 border-none font-bold"
                        >
                          ✓ Confirm GCash Payment (Clear Balance)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const updated: Customer = { ...viewCust, paymentScreenshotUrl: undefined };
                            setCustomers(customers.map(c => c.id === viewCust.id ? updated : c));
                            setViewCust(updated);
                          }}
                          className="btn btn-secondary text-xs py-2.5 text-brand-red hover:bg-red-50 border-brand-red/30"
                        >
                          Decline Receipt
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Pending Prepaid Plan Verification Card */}
                  {viewCust.pendingAdvancePlanType && (
                    <div className="mb-5 p-4 bg-amber-50 border border-amber-200 rounded-2xl shadow-xs">
                      <div className="flex items-center justify-between mb-2">
                        <div className="text-xs font-bold text-amber-950 uppercase tracking-wider flex items-center gap-1.5">
                          <span>⭐</span> Pending Prepaid Plan ({viewCust.pendingAdvancePlanType === '1-year' ? '1-Year ₱10,000' : '1-Month ₱950'})
                        </div>
                        {viewCust.pendingAdvanceReceiptUrl && (
                          <button
                            type="button"
                            onClick={() => setViewReceiptUrl(viewCust.pendingAdvanceReceiptUrl || null)}
                            className="text-xs bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 px-3 py-1 rounded-lg font-bold shadow-xs transition-colors"
                          >
                            View Receipt
                          </button>
                        )}
                      </div>
                      <div className="text-xs text-amber-900 mb-3">
                        The customer submitted a payment receipt for the <strong className="font-bold">{viewCust.pendingAdvancePlanType === '1-year' ? '1-Year' : '1-Month'} Prepaid Plan</strong>.
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const now = Date.now();
                            const durationDays = viewCust.pendingAdvancePlanType === '1-year' ? 365 : 30;
                            const expiration = now + (durationDays * 24 * 60 * 60 * 1000);
                            const updated: Customer = {
                              ...viewCust,
                              advancePlanType: viewCust.pendingAdvancePlanType,
                              advancePlanStart: now,
                              advancePlanExpiration: expiration,
                              advanceReceiptUrl: viewCust.pendingAdvanceReceiptUrl || viewCust.advanceReceiptUrl,
                              pendingAdvancePlanType: undefined,
                              pendingAdvanceReceiptUrl: undefined
                            };
                            setCustomers(customers.map(c => c.id === viewCust.id ? updated : c));
                            setViewCust(updated);
                          }}
                          className="btn btn-primary flex-1 text-xs py-2.5 bg-brand-green hover:bg-emerald-600 border-none font-bold"
                        >
                          ✓ Confirm & Activate Prepaid Plan
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const updated: Customer = {
                              ...viewCust,
                              pendingAdvancePlanType: undefined,
                              pendingAdvanceReceiptUrl: undefined
                            };
                            setCustomers(customers.map(c => c.id === viewCust.id ? updated : c));
                            setViewCust(updated);
                          }}
                          className="btn btn-secondary text-xs py-2.5 text-brand-red hover:bg-red-50 border-brand-red/30"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Advance Payment / Prepaid Subscription Plan Management */}
                  <div className="mb-6 p-4 bg-slate-50 rounded-2xl border border-slate-200 shadow-xs">
                    <div className="font-bold text-xs uppercase tracking-wider text-slate-800 mb-2 flex items-center justify-between">
                      <span>⭐ Advance Payment / Prepaid Plan</span>
                      {viewCust.advancePlanExpiration && viewCust.advancePlanExpiration > Date.now() ? (
                        <span className="badge badge-paid text-[10px]">Active</span>
                      ) : (
                        <span className="badge badge-unpaid text-[10px]">Inactive</span>
                      )}
                    </div>

                    {viewCust.advancePlanExpiration && viewCust.advancePlanExpiration > Date.now() ? (
                      <div className="mb-3 text-xs space-y-1.5 bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
                        <div className="flex justify-between font-bold">
                          <span>Plan Type:</span>
                          <span className="text-brand-blue">{viewCust.advancePlanType === '1-year' ? '1-Year Paid Plan' : '1-Month Paid Plan'}</span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>Valid Until:</span>
                          <span className="font-semibold text-slate-800">{new Date(viewCust.advancePlanExpiration).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        </div>
                        {viewCust.advanceReceiptUrl && (
                          <div className="pt-2 flex justify-between items-center border-t border-slate-100">
                            <span className="text-slate-500 font-medium">Payment Receipt:</span>
                            <button
                              type="button"
                              onClick={() => setViewReceiptUrl(viewCust.advanceReceiptUrl || null)}
                              className="text-xs text-brand-blue font-bold underline hover:text-brand-blue-dark"
                            >
                              View Receipt ↗
                            </button>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            const updated: Customer = {
                              ...viewCust,
                              advancePlanType: undefined,
                              advancePlanStart: undefined,
                              advancePlanExpiration: undefined,
                              advanceReceiptUrl: undefined
                            };
                            setCustomers(customers.map(c => c.id === viewCust.id ? updated : c));
                            setViewCust(updated);
                          }}
                          className="mt-3 w-full btn btn-sm bg-red-50 text-red-600 hover:bg-red-100 text-xs font-bold border border-red-200"
                        >
                          Revoke / Remove Plan
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setAssignPlanType('1-month')}
                            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${assignPlanType === '1-month' ? 'bg-brand-blue text-white shadow-xs' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'}`}
                          >
                            1-Month Plan
                          </button>
                          <button
                            type="button"
                            onClick={() => setAssignPlanType('1-year')}
                            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${assignPlanType === '1-year' ? 'bg-brand-blue text-white shadow-xs' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'}`}
                          >
                            1-Year Plan
                          </button>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Attach Payment Receipt / Screenshot</label>
                          {assignReceiptUrl && (
                            <div className="relative w-fit mb-2">
                              <img src={assignReceiptUrl} alt="Advance Plan Receipt" className="w-20 h-20 object-cover rounded-xl border border-brand-blue shadow-xs" />
                              <button
                                type="button"
                                onClick={() => setAssignReceiptUrl('')}
                                className="absolute -top-1.5 -right-1.5 bg-red-600 text-white rounded-full w-5 h-5 text-[10px] font-bold flex items-center justify-center"
                              >
                                ×
                              </button>
                            </div>
                          )}
                          <input 
                            type="file" 
                            accept="image/*"
                            className="form-control text-xs py-1.5 w-full file:mr-2 file:py-0.5 file:px-2 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-brand-blue/10 file:text-brand-blue"
                            onChange={e => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                  setAssignReceiptUrl(reader.result as string);
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            const now = Date.now();
                            const durationDays = assignPlanType === '1-year' ? 365 : 30;
                            const expiration = now + (durationDays * 24 * 60 * 60 * 1000);
                            const updated: Customer = {
                              ...viewCust,
                              advancePlanType: assignPlanType,
                              advancePlanStart: now,
                              advancePlanExpiration: expiration,
                              advanceReceiptUrl: assignReceiptUrl || undefined
                            };
                            setCustomers(customers.map(c => c.id === viewCust.id ? updated : c));
                            setViewCust(updated);
                            setAssignReceiptUrl('');
                          }}
                          className="w-full btn btn-primary text-xs py-2.5 font-bold shadow-xs"
                        >
                          Grant {assignPlanType === '1-year' ? '1-Year' : '1-Month'} Prepaid Plan
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 text-sm text-brand-gray mb-6">
                    <div className="flex items-start gap-2"><MapPin size={16} className="mt-0.5 shrink-0" /> {viewCust.address}</div>
                    <div className="flex items-center gap-2"><Phone size={16} className="shrink-0" /> {viewCust.phone || 'N/A'}</div>
                  </div>

                  {/* Customer Image Upload Section */}
                  <div className="mb-6 p-4 bg-brand-gray-light rounded-xl border border-brand-border">
                    <label className="block text-xs font-semibold text-brand-dark uppercase tracking-wider mb-2">Upload or Update Customer Photo</label>
                    <input 
                      type="file" 
                      accept="image/*"
                      className="form-control text-xs py-1.5 w-full file:mr-3 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-brand-blue/10 file:text-brand-blue hover:file:bg-brand-blue/20"
                      onChange={e => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            const updated = { ...viewCust, profilePictureUrl: reader.result as string };
                            setCustomers(customers.map(c => c.id === viewCust.id ? updated : c));
                            setViewCust(updated);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </div>

                  {/* Customer Note Section */}
                  <div className="mb-6 p-4 bg-brand-gray-light rounded-xl border border-brand-border">
                    <label className="block text-xs font-semibold text-brand-dark uppercase tracking-wider mb-2">Customer Note / Memo</label>
                    <textarea 
                      className="form-control text-sm py-2 w-full mb-2"
                      placeholder="Add admin notes about this customer (e.g. delivery preferences, special instructions)..."
                      rows={2}
                      value={viewCust.note || ''}
                      onChange={e => {
                        const updated = { ...viewCust, note: e.target.value };
                        setViewCust(updated);
                        setCustomers(customers.map(c => c.id === viewCust.id ? updated : c));
                      }}
                    />
                    <div className="text-[11px] text-brand-gray">Notes are automatically saved as you type.</div>
                  </div>

                  <div className="font-bold mb-3 flex justify-between items-end">
                    <span>Order History</span>
                    <span className="text-xs font-normal text-brand-gray">{custOrders.length} orders</span>
                  </div>
                  
                  <div className="space-y-3 mb-6 max-h-48 overflow-y-auto pr-1">
                    {custOrders.slice(0,6).map(o => (
                      <div key={o.id} className="flex justify-between items-center py-2 border-b border-[#f0f3f8] text-sm">
                        <div>
                          <div className="font-medium">{o.type==='slim'?'🔵 Slim':'🟢 Round'} ×{o.qty} — {o.method==='delivery'?'🚚 Delivery':'🏪 Pick-up'}</div>
                          <div className="text-xs text-brand-gray mt-0.5 flex items-center gap-2">
                            <span>{new Date(o.date).toLocaleDateString('en-PH')}</span>
                            {o.paymentScreenshotUrl && (
                              <button
                                type="button"
                                onClick={() => setViewReceiptUrl(o.paymentScreenshotUrl || null)}
                                className="text-[11px] text-brand-blue hover:underline font-bold inline-flex items-center gap-0.5"
                              >
                                🧾 Receipt
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold mb-0.5">₱{formatCurrency(o.total)}</div>
                          <span className={`badge text-[10px] ${o.paid ? 'badge-paid' : 'badge-unpaid'} mr-1`}>{o.paid ? 'Paid' : 'Unpaid'}</span>
                          {o.paid && o.paidDate && (
                            <div className="text-[10px] text-brand-green font-semibold mt-0.5">
                              Paid: {new Date(o.paidDate).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    {custOrders.length === 0 && <div className="text-sm text-brand-gray py-4 text-center">No order history available.</div>}
                  </div>

                  <div className="pt-4 border-t border-brand-border">
                    <label className="block text-sm font-medium mb-2">Record Payment</label>
                    <div className="flex gap-2 mb-4">
                      <input 
                        type="number" 
                        className="form-control flex-1" 
                        placeholder="Payment Amount (₱)" 
                        value={adjAmount}
                        onChange={e => setAdjAmount(e.target.value)}
                        min="0"
                      />
                      <button className="btn btn-primary whitespace-nowrap" onClick={handleRecordPayment}>Apply Payment</button>
                    </div>

                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* Receipt Lightbox Modal for Admin */}
      {viewReceiptUrl && (
        <div 
          className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center z-[100] p-4 animate-in fade-in duration-150"
          onClick={() => setViewReceiptUrl(null)}
        >
          <div 
            className="bg-white rounded-3xl p-6 sm:p-7 max-w-lg w-full shadow-2xl relative animate-in zoom-in-95 duration-150"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-heading text-lg font-bold text-brand-dark flex items-center gap-2">
                <span>🧾</span> Customer Payment Receipt
              </h3>
              <button
                onClick={() => setViewReceiptUrl(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center transition-colors"
              >
                ×
              </button>
            </div>
            <div className="rounded-2xl overflow-hidden border border-brand-border bg-slate-50 flex items-center justify-center p-2 max-h-[65vh]">
              <img 
                src={viewReceiptUrl} 
                alt="Payment Receipt" 
                className="max-h-[60vh] w-auto max-w-full object-contain rounded-xl shadow-xs" 
              />
            </div>
            <div className="mt-5 flex justify-between items-center">
              <span className="text-xs text-brand-gray">Customer submitted screenshot</span>
              <button
                type="button"
                onClick={() => setViewReceiptUrl(null)}
                className="px-5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
