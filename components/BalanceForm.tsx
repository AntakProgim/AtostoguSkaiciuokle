
import React, { useState } from 'react';
import { Balance } from '../types';
import { Plus, Trash2, Calendar as CalendarIcon } from 'lucide-react';
import { formatDateLT } from '../utils/dateUtils';
import { CalendarModal } from './CalendarModal';

interface Props {
  balances: Balance[];
  onAdd: (balance: Balance) => void;
  onRemove: (id: string) => void;
}

export const BalanceForm: React.FC<Props> = ({ balances, onAdd, onRemove }) => {
  const [type, setType] = useState('Kasmetinės');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [days, setDays] = useState('');
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!type || !start || !end || !days) return;

    const newBalance: Balance = {
      id: crypto.randomUUID(),
      type,
      periodStart: start,
      periodEnd: end,
      totalDays: parseFloat(days),
    };
    onAdd(newBalance);
    // Reset fields
    setStart('');
    setEnd('');
    setDays('');
  };

  const handleRemove = (id: string) => {
    if (window.confirm('Ar tikrai norite pašalinti šį atostogų likutį?')) {
      onRemove(id);
    }
  };

  const handleDateSelect = (s: string, e: string) => {
    setStart(s);
    setEnd(e);
  };

  const getBadgeColor = (typeStr: string) => {
    const lower = typeStr.toLowerCase();
    if (lower.includes('kasmet')) return 'bg-green-100 text-green-700 border-green-200';
    if (lower.includes('papild')) return 'bg-purple-100 text-purple-700 border-purple-200';
    if (lower.includes('nemokam')) return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  // Create a sorted copy to avoid mutating the prop
  const sortedBalances = [...balances].sort((a, b) => a.periodStart.localeCompare(b.periodStart));

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
      <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
        1. Sukauptos atostogos
      </h2>
      
      {/* Form */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6 items-end">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-500 uppercase">Tipas</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none bg-white h-[42px] text-sm"
            required
          >
            <option value="Kasmetinės">Kasmetinės</option>
            <option value="Papildomos">Papildomos</option>
            <option value="Nemokamos">Nemokamos</option>
            <option value="Kalendorinės">Kalendorinės</option>
            <option value="Kita">Kita</option>
          </select>
        </div>
        <div className="flex flex-col gap-1 md:col-span-2">
           <label className="text-xs font-semibold text-slate-500 uppercase truncate" title="Laikotarpis Nuo - Iki">
            Laikotarpis (Nuo — Iki)
          </label>
          <div className="relative">
            <input 
                type="text" 
                value={start && end ? `${start} — ${end}` : ''}
                readOnly
                onClick={() => setIsCalendarOpen(true)}
                className="w-full border border-slate-300 rounded-lg p-2 pl-9 focus:ring-2 focus:ring-blue-500 outline-none text-sm h-[42px] cursor-pointer bg-white"
                placeholder="Pasirinkite laikotarpį..."
                required
            />
            <CalendarIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          </div>
        </div>
        
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-500 uppercase">Likutis (d.d.)</label>
          <input 
            type="number" 
            step="0.01"
            value={days} 
            onChange={e => setDays(e.target.value)}
            className="border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none h-[42px] text-sm"
            placeholder="0"
            required
          />
        </div>
        <button 
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors h-[42px] text-sm"
        >
          <Plus size={18} /> Pridėti
        </button>
      </form>

      <CalendarModal 
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        onSelect={handleDateSelect}
        initialStartDate={start}
        initialEndDate={end}
      />

      {/* List */}
      <div className="space-y-3">
        {sortedBalances.length === 0 && (
          <p className="text-slate-400 text-sm italic text-center py-4">Nėra įvestų atostogų likučių.</p>
        )}
        {sortedBalances.map((balance) => (
          <div key={balance.id} className="flex flex-col sm:flex-row sm:items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-100 group gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 w-full">
              <span className={`text-sm font-bold px-3 py-1 rounded border whitespace-nowrap ${getBadgeColor(balance.type)}`}>
                {balance.type}
              </span>
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-6 text-slate-600 text-sm w-full">
                <span className="whitespace-nowrap">
                  Laikotarpis: <span className="font-medium text-slate-800">{formatDateLT(balance.periodStart)} — {formatDateLT(balance.periodEnd)}</span>
                </span>
                <span className="whitespace-nowrap">
                  Likutis: <span className="font-bold text-slate-900">{balance.totalDays} d.d.</span>
                </span>
              </div>
            </div>
            <button 
              onClick={() => handleRemove(balance.id)}
              className="text-slate-400 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-lg self-end sm:self-center"
              title="Pašalinti"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
