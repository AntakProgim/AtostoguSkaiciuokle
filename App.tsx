import React, { useState, useEffect } from 'react';
import { Balance, VacationRequest } from './types';
import { BalanceForm } from './components/BalanceForm';
import { VacationInput } from './components/VacationInput';
import { ResultSummary } from './components/ResultSummary';
import { HolidayCalendar } from './components/HolidayCalendar';
import { useCalculation } from './hooks/useCalculation';
import { calculateWorkingDays } from './utils/dateUtils';
import { Calculator, Download, Trash2 } from 'lucide-react';

const SAMPLE_BALANCES: Balance[] = [];

const SAMPLE_REQUESTS: VacationRequest[] = [];

const App: React.FC = () => {
  // State for Balances
  const [balances, setBalances] = useState<Balance[]>(() => {
    const saved = localStorage.getItem('lt_vacation_balances');
    return saved ? JSON.parse(saved) : SAMPLE_BALANCES;
  });

  // State for Requests
  const [requests, setRequests] = useState<VacationRequest[]>(() => {
    const saved = localStorage.getItem('lt_vacation_requests');
    return saved ? JSON.parse(saved) : SAMPLE_REQUESTS;
  });

  // Persistence
  useEffect(() => {
    localStorage.setItem('lt_vacation_balances', JSON.stringify(balances));
  }, [balances]);

  useEffect(() => {
    localStorage.setItem('lt_vacation_requests', JSON.stringify(requests));
  }, [requests]);

  // Handlers
  const addBalance = (b: Balance) => setBalances(prev => [...prev, b]);
  const removeBalance = (id: string) => setBalances(prev => prev.filter(b => b.id !== id));
  
  const addRequest = (r: VacationRequest) => setRequests(prev => [...prev, r]);
  const removeRequest = (id: string) => setRequests(prev => prev.filter(r => r.id !== id));

  const handleExportData = () => {
    const headers = [
      'Kategorija', 
      'ID', 
      'Tipas', 
      'Laikotarpis Nuo', 
      'Laikotarpis Iki', 
      'Sukaupta/Prašoma (d.d.)', 
      'Panaudota (d.d.)', 
      'Likutis (d.d.)'
    ];
    
    const delimiter = ';'; // Semicolon is better for Excel in LT locale
    
    const escape = (val: any) => {
      const str = val === null || val === undefined ? '' : String(val);
      if (str.includes(delimiter) || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const balanceRows = result.balanceSummaries.map(b => 
      [
        'Likutis', 
        b.balanceId, 
        b.type, 
        b.periodStart, 
        b.periodEnd, 
        b.originalTotal, 
        (b.originalTotal - b.remaining).toFixed(2), 
        b.remaining.toFixed(2)
      ].map(escape).join(delimiter)
    );
    
    const logRows = result.logs.map(log => 
      [
        'Panaudojimas',
        log.requestId,
        log.requestType,
        log.requestPeriod.start,
        log.requestPeriod.end,
        '',
        log.daysDeducted.toFixed(2),
        log.balanceId === 'unpaid' ? 'Trūkumas' : `${log.balancePeriod.start} — ${log.balancePeriod.end}`
      ].map(escape).join(delimiter)
    );

    const csvContent = [
      headers.map(escape).join(delimiter),
      ...balanceRows,
      ...logRows
    ].join('\n');

    // Add BOM for Excel UTF-8 compatibility
    const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `atostogu_duomenys_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // Calculation Engine
  const result = useCalculation(balances, requests);

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <Calculator size={24} />
            </div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">
              Atostogų <span className="text-blue-600">skaičiuoklė</span>
            </h1>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <button 
              onClick={handleExportData}
              className="text-sm text-slate-600 hover:text-blue-600 font-medium flex items-center gap-2 transition-colors px-3 py-2 rounded-lg hover:bg-blue-50"
              title="Atsisiųsti duomenis CSV formatu"
            >
              <Download size={18} />
              <span className="hidden sm:inline">Eksportuoti duomenis</span>
            </button>
            <div className="h-6 w-px bg-slate-200 hidden sm:block"></div>
            <button 
              onClick={() => {
                setBalances([]);
                setRequests([]);
              }}
              className="text-sm text-red-500 hover:text-red-700 font-medium flex items-center gap-2 transition-colors px-3 py-2 rounded-lg hover:bg-red-50"
            >
              <Trash2 size={18} />
              <span className="hidden sm:inline">Išvalyti viską</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          
          {/* Info Block */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-800">
            <p className="mb-2"><strong>Kaip tai veikia?</strong> Įveskite sukauptas atostogų dienas pagal laikotarpius ir savo planuojamas atostogas. Sistema automatiškai paskaičiuos panaudojimą pagal Lietuvos šventes ir savaitgalius.</p>
            <ul className="list-disc list-inside space-y-1 text-xs opacity-90">
              <li><strong>3 metų taisyklė:</strong> Kasmetinės atostogos anuliuojamos po 3 metų.</li>
              <li><strong>Papildomos atostogos:</strong> Galioja tik einamaisiais kalendoriniais metais.</li>
              <li><strong>Darbo metai:</strong> Skaičiuojami nuo jūsų įsidarbinimo datos (pvz., 2013-05-04 iki 2014-05-03).</li>
              <li><strong>Nemokamos atostogos:</strong> Rekomenduojama neviršyti 14 d.d. per darbo metus.</li>
            </ul>
          </div>

          {/* Input Section Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <BalanceForm 
                balances={balances} 
                onAdd={addBalance} 
                onRemove={removeBalance} 
              />
            </div>
            <div>
              <VacationInput 
                requests={requests} 
                onAdd={addRequest} 
                onRemove={removeRequest} 
              />
            </div>
          </div>

          {/* Results */}
          <ResultSummary result={result} />

          {/* Holiday Calendar */}
          <HolidayCalendar />
        </div>
      </main>
    </div>
  );
};

export default App;