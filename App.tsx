import React, { useState, useEffect } from 'react';
import { Balance, VacationRequest } from './types';
import { BalanceForm } from './components/BalanceForm';
import { VacationInput } from './components/VacationInput';
import { ResultSummary } from './components/ResultSummary';
import { HolidayCalendar } from './components/HolidayCalendar';
import { useCalculation } from './hooks/useCalculation';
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
    const headers = ['Duomenų tipas', 'ID', 'Tipas', 'Laikotarpis Nuo', 'Laikotarpis Iki', 'Dienų skaičius'];
    
    const balanceRows = balances.map(b => 
      ['Likutis', b.id, b.type, b.periodStart, b.periodEnd, b.totalDays].join(',')
    );
    
    const requestRows = requests.map(r => 
      ['Prašymas', r.id, r.type, r.startDate, r.endDate, ''].join(',')
    );

    const csvContent = [
      headers.join(','),
      ...balanceRows,
      ...requestRows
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
                if(confirm("Ar tikrai norite išvalyti visus duomenis?")) {
                  setBalances([]);
                  setRequests([]);
                }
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
            <p><strong>Kaip tai veikia?</strong> Įveskite sukauptas atostogų dienas pagal laikotarpius (kasmetines atostogas už darbo metus ar tikslines už kalendorinius metus) ir jūsų planuojamas atostogas. Sistema automatiškai paskaičiuos, kiek darbo dienų bus panaudota, atsižvelgiant į Lietuvos šventines dienas ir savaitgalius. Pirmiausia surašomi seniausių laikotarpių likučiai.</p>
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