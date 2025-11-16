
import React, { useState } from 'react';
import { VacationRequest } from '../types';
import { Plus, Trash2, Calendar as CalendarIcon, AlertCircle, X, Check, CalendarPlus, Mail, Bell } from 'lucide-react';
import { formatDateLT, calculateWorkingDays, isWorkingDay } from '../utils/dateUtils';
import { parseISO, areIntervalsOverlapping, addDays, format, differenceInCalendarDays } from 'date-fns';
import { CalendarModal } from './CalendarModal';

interface Props {
  requests: VacationRequest[];
  onAdd: (req: VacationRequest) => void;
  onRemove: (id: string) => void;
}

export const VacationInput: React.FC<Props> = ({ requests, onAdd, onRemove }) => {
  const [type, setType] = useState('Kasmetinės');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  
  // State for confirmation modal
  const [pendingRequest, setPendingRequest] = useState<VacationRequest | null>(null);

  const checkForOverlap = (startDate: string, endDate: string): boolean => {
    const newStart = parseISO(startDate);
    const newEnd = parseISO(endDate);

    return requests.some(req => {
      const existingStart = parseISO(req.startDate);
      const existingEnd = parseISO(req.endDate);
      
      return areIntervalsOverlapping(
        { start: existingStart, end: existingEnd },
        { start: newStart, end: newEnd },
        { inclusive: true }
      );
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!start || !end || !type) {
      setError('Užpildykite visus laukus.');
      return;
    }

    const startDateObj = parseISO(start);
    const endDateObj = parseISO(end);

    if (startDateObj > endDateObj) {
        setError('Pradžios data negali būti vėlesnė už pabaigos datą.');
        return;
    }

    // Check if start or end date is a non-working day (weekend or holiday)
    if (!isWorkingDay(startDateObj)) {
        setError('Atostogų pradžia negali būti savaitgalį ar šventinę dieną.');
        return;
    }

    if (!isWorkingDay(endDateObj)) {
        setError('Atostogų pabaiga negali būti savaitgalį ar šventinę dieną.');
        return;
    }

    if (checkForOverlap(start, end)) {
        setError('Šiuo laikotarpiu jau suplanuotos atostogos.');
        return;
    }
    
    const newReq: VacationRequest = {
      id: crypto.randomUUID(),
      type,
      startDate: start,
      endDate: end,
    };

    // Instead of adding immediately, set as pending to show confirmation
    setPendingRequest(newReq);
  };

  const confirmAdd = () => {
    if (pendingRequest) {
        onAdd(pendingRequest);
        setPendingRequest(null);
        // Reset dates but keep type as user might be entering multiple
        setStart('');
        setEnd('');
    }
  };

  const cancelAdd = () => {
    setPendingRequest(null);
  };

  const handleRemove = (id: string) => {
    if (window.confirm('Ar tikrai norite pašalinti šį prašymą?')) {
      onRemove(id);
    }
  };

  const handleDateSelect = (s: string, e: string) => {
    setStart(s);
    setEnd(e);
  };

  const openCalendar = () => {
    setError(null);
    setIsCalendarOpen(true);
  };

  const addToGoogleCalendar = (req: VacationRequest) => {
    const startDate = parseISO(req.startDate);
    const endDate = parseISO(req.endDate);
    // Google Calendar all-day events are exclusive of the end date, so we add 1 day
    const endExclusive = addDays(endDate, 1);
    
    const title = encodeURIComponent(`Atostogos: ${req.type}`);
    const details = encodeURIComponent('Suskaičiuota su Atostogų skaičiuokle.');
    const dates = `${format(startDate, 'yyyyMMdd')}/${format(endExclusive, 'yyyyMMdd')}`;
    
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}`;
    window.open(url, '_blank');
  };

  const openGmailSettings = () => {
    // Direct link to Gmail settings (General tab where Vacation Responder lives)
    window.open('https://mail.google.com/mail/u/0/#settings/general', '_blank');
  };

  // Create a sorted copy to avoid mutating the prop
  const sortedRequests = [...requests].sort((a, b) => a.startDate.localeCompare(b.startDate));

  // Check for upcoming vacations (within next 3 days) to show reminder
  const upcomingRequest = sortedRequests.find(req => {
    const diff = differenceInCalendarDays(parseISO(req.startDate), new Date());
    return diff >= 0 && diff <= 3;
  });

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-full flex flex-col relative">
      <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
        2. Planuojamos atostogos
      </h2>

      {/* Upcoming Vacation Alert */}
      {upcomingRequest && (
        <div className="mb-6 p-3 bg-amber-50 border border-amber-200 rounded-lg flex flex-col gap-2 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-start gap-2">
                <Bell className="text-amber-600 flex-shrink-0 mt-0.5" size={18} />
                <div>
                    <p className="text-sm font-bold text-amber-900">Artėja atostogos!</p>
                    <p className="text-xs text-amber-700 mt-0.5">
                        Nuo <span className="font-medium">{formatDateLT(upcomingRequest.startDate)}</span>. Nepamirškite nustatyti el. pašto atsakiklio.
                    </p>
                </div>
            </div>
             <button 
                onClick={openGmailSettings}
                className="text-xs bg-white border border-amber-200 hover:bg-amber-100 text-amber-800 py-1.5 px-3 rounded-md flex items-center justify-center gap-2 transition-colors font-medium self-start ml-6"
            >
                <Mail size={14} />
                Nustatyti Gmail atsakiklį
            </button>
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm animate-in fade-in slide-in-from-top-2">
            <AlertCircle size={16} className="flex-shrink-0" />
            {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 mb-6">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-500 uppercase">Tipas</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm h-[42px]"
            required
          >
            <option value="Kasmetinės">Kasmetinės</option>
            <option value="Papildomos">Papildomos</option>
            <option value="Nemokamos">Nemokamos</option>
            <option value="Tėvystės">Tėvystės</option>
            <option value="Kita">Kita</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-500 uppercase truncate" title="Nuo (MMMM-MM-DD)">
              Nuo
            </label>
            <div className="relative">
                <input 
                    type="text" 
                    value={start}
                    readOnly
                    onClick={openCalendar}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none text-sm h-[42px] cursor-pointer bg-white"
                    placeholder="YYYY-MM-DD"
                    required
                />
                <div 
                    className="absolute inset-0 cursor-pointer" 
                    onClick={openCalendar} 
                    title="Pasirinkti kalendoriuje"
                />
            </div>
            </div>
            <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-500 uppercase truncate" title="Iki (MMMM-MM-DD)">
              Iki
            </label>
            <div className="relative">
                <input 
                    type="text" 
                    value={end} 
                    readOnly
                    onClick={openCalendar}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none text-sm h-[42px] cursor-pointer bg-white"
                    placeholder="YYYY-MM-DD"
                    required
                />
                <div 
                    className="absolute inset-0 cursor-pointer" 
                    onClick={openCalendar}
                    title="Pasirinkti kalendoriuje"
                />
            </div>
            </div>
        </div>

        <button
          type="button"
          onClick={openCalendar}
          className="text-blue-600 bg-blue-50 hover:bg-blue-100 font-medium py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors text-sm border border-blue-200 border-dashed"
        >
            <CalendarIcon size={16} /> Pasirinkti kalendoriuje
        </button>

        <button 
          type="submit"
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors w-full h-[42px] text-sm mt-2"
        >
          <Plus size={18} /> Pridėti prašymą
        </button>
      </form>

      <div className="space-y-3 flex-grow">
        {sortedRequests.length === 0 && (
          <p className="text-slate-400 text-sm italic text-center py-4">Nėra įvestų prašymų.</p>
        )}
        {sortedRequests.map((req) => {
          const workDays = calculateWorkingDays(req.startDate, req.endDate);
          return (
            <div key={req.id} className="bg-slate-50 p-3 rounded-lg border border-slate-100 group hover:border-slate-200 transition-colors">
              <div className="flex items-start justify-between mb-2">
                <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-500 uppercase mb-0.5">{req.type}</span>
                    <div className="flex items-center gap-2 text-slate-800 font-medium text-sm">
                        <CalendarIcon size={14} className="text-indigo-500" />
                        {formatDateLT(req.startDate)} — {formatDateLT(req.endDate)}
                    </div>
                    <span className="text-xs text-slate-500 mt-1">
                    Reikės: <span className="font-bold text-indigo-600">{workDays} d.d.</span>
                    </span>
                </div>
                <button 
                    onClick={() => handleRemove(req.id)}
                    className="text-slate-400 hover:text-red-500 transition-colors p-1.5 hover:bg-red-50 rounded-lg -mt-1 -mr-1"
                    title="Pašalinti"
                >
                    <Trash2 size={16} />
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 mt-2 pt-2 border-t border-slate-200/60">
                 <button 
                    onClick={() => addToGoogleCalendar(req)}
                    className="flex-1 text-xs bg-white border border-slate-200 hover:bg-blue-50 hover:border-blue-200 text-slate-600 hover:text-blue-700 py-1.5 px-2 rounded-md flex items-center justify-center gap-1.5 transition-all"
                    title="Eksportuoti į Google Kalendorių"
                 >
                    <CalendarPlus size={14} />
                    <span className="hidden sm:inline">Kalendorius</span>
                    <span className="sm:hidden">GCal</span>
                 </button>
                 <button 
                    onClick={openGmailSettings}
                    className="flex-1 text-xs bg-white border border-slate-200 hover:bg-orange-50 hover:border-orange-200 text-slate-600 hover:text-orange-700 py-1.5 px-2 rounded-md flex items-center justify-center gap-1.5 transition-all"
                    title="Nustatyti Gmail atsakiklį"
                 >
                    <Mail size={14} />
                    <span className="hidden sm:inline">Gmail OOO</span>
                    <span className="sm:hidden">OOO</span>
                 </button>
              </div>
            </div>
          );
        })}
      </div>

      <CalendarModal 
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        onSelect={handleDateSelect}
        initialStartDate={start}
        initialEndDate={end}
      />

      {/* Confirmation Modal */}
      {pendingRequest && (
        <div className="absolute inset-0 bg-white/90 backdrop-blur-[2px] z-10 flex items-center justify-center p-4 rounded-xl animate-in fade-in duration-200">
            <div className="bg-white shadow-xl border border-slate-200 rounded-xl p-6 w-full max-w-xs relative">
                <button 
                    onClick={cancelAdd}
                    className="absolute top-2 right-2 text-slate-400 hover:text-slate-600"
                >
                    <X size={20} />
                </button>
                
                <h3 className="text-lg font-bold text-slate-800 mb-4 text-center">Patvirtinti prašymą</h3>
                
                <div className="space-y-3 mb-6">
                    <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                        <span className="text-sm text-slate-500">Tipas:</span>
                        <span className="text-sm font-bold text-slate-800">{pendingRequest.type}</span>
                    </div>
                    <div className="flex flex-col border-b border-slate-50 pb-2">
                        <span className="text-sm text-slate-500 mb-1">Laikotarpis:</span>
                        <span className="text-sm font-medium text-slate-800">
                             {formatDateLT(pendingRequest.startDate)} — {formatDateLT(pendingRequest.endDate)}
                        </span>
                    </div>
                    <div className="flex justify-between items-center pt-1">
                        <span className="text-sm text-slate-500">Reikės dienų:</span>
                        <span className="text-lg font-bold text-indigo-600">
                            {calculateWorkingDays(pendingRequest.startDate, pendingRequest.endDate)} d.d.
                        </span>
                    </div>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={cancelAdd}
                        className="flex-1 py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium text-sm transition-colors"
                    >
                        Atšaukti
                    </button>
                    <button
                        onClick={confirmAdd}
                        className="flex-1 py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
                    >
                        <Check size={16} />
                        Patvirtinti
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};
