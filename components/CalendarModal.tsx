
import React, { useState, useEffect, useMemo } from 'react';
import { 
  format, 
  parseISO, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  startOfWeek, 
  endOfWeek, 
  isSameDay, 
  addMonths, 
  subMonths,
  isBefore,
  isWithinInterval,
  isWeekend,
  getDate
} from 'date-fns';
import { lt } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, X, Check } from 'lucide-react';
import { getLithuanianHolidaysData } from '../utils/dateUtils';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (startDate: string, endDate: string) => void;
  initialStartDate?: string;
  initialEndDate?: string;
}

export const CalendarModal: React.FC<Props> = ({ 
  isOpen, 
  onClose, 
  onSelect, 
  initialStartDate, 
  initialEndDate 
}) => {
  const [viewDate, setViewDate] = useState(new Date());
  const [tempStart, setTempStart] = useState<Date | null>(null);
  const [tempEnd, setTempEnd] = useState<Date | null>(null);

  // Initialize state when modal opens
  useEffect(() => {
    if (isOpen) {
      const s = initialStartDate ? parseISO(initialStartDate) : null;
      const e = initialEndDate ? parseISO(initialEndDate) : null;
      
      if (s) {
        setTempStart(s);
        setViewDate(s); // Focus view on start date
      } else {
        setTempStart(null);
        setViewDate(new Date());
      }
      
      if (e) setTempEnd(e);
      else setTempEnd(null);
    }
  }, [isOpen, initialStartDate, initialEndDate]);

  const handlePrevMonth = () => setViewDate(subMonths(viewDate, 1));
  const handleNextMonth = () => setViewDate(addMonths(viewDate, 1));

  const handleDateClick = (day: Date) => {
    if (!tempStart || (tempStart && tempEnd)) {
      setTempStart(day);
      setTempEnd(null);
    } else {
      // We have tempStart but no tempEnd
      if (isBefore(day, tempStart)) {
        setTempStart(day);
        setTempEnd(null);
      } else {
        setTempEnd(day);
      }
    }
  };

  const confirmSelection = () => {
    if (tempStart) {
        const s = format(tempStart, 'yyyy-MM-dd');
        const e = tempEnd ? format(tempEnd, 'yyyy-MM-dd') : format(tempStart, 'yyyy-MM-dd');
        onSelect(s, e);
        onClose();
    }
  };

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(viewDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { locale: lt });
    const endDate = endOfWeek(monthEnd, { locale: lt });
    
    return eachDayOfInterval({ start: startDate, end: endDate });
  }, [viewDate]);

  const getDayClasses = (day: Date) => {
    const isCurrentMonth = day.getMonth() === viewDate.getMonth();
    const holidays = getLithuanianHolidaysData(day.getFullYear());
    const isHoliday = holidays.some(h => isSameDay(h.date, day));
    const isWknd = isWeekend(day);
    
    let classes = "h-9 w-full flex items-center justify-center rounded-lg text-sm relative transition-colors ";
    
    // Selection logic
    const isStart = tempStart && isSameDay(day, tempStart);
    const isEnd = tempEnd && isSameDay(day, tempEnd);
    const isInRange = tempStart && tempEnd && isWithinInterval(day, { start: tempStart, end: tempEnd });

    if (isStart || isEnd) {
      classes += "bg-blue-600 text-white font-bold hover:bg-blue-700 z-10 ";
    } else if (isInRange) {
      classes += "bg-blue-100 text-blue-900 hover:bg-blue-200 ";
    } else {
      classes += "hover:bg-slate-100 cursor-pointer ";
      if (!isCurrentMonth) classes += "text-slate-300 ";
      else if (isHoliday) classes += "text-red-600 font-bold bg-red-50 ";
      else if (isWknd) classes += "text-slate-500 ";
      else classes += "text-slate-700 ";
    }

    return classes;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-start justify-center p-4 pt-20 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-slate-50 border-b border-slate-100 p-4 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-lg capitalize">
                {format(viewDate, 'LLLL yyyy', { locale: lt })}
            </h3>
            <div className="flex items-center gap-1">
                <button type="button" onClick={handlePrevMonth} className="p-2 hover:bg-white rounded-lg text-slate-600 transition-colors border border-transparent hover:border-slate-200">
                    <ChevronLeft size={20} />
                </button>
                <button type="button" onClick={handleNextMonth} className="p-2 hover:bg-white rounded-lg text-slate-600 transition-colors border border-transparent hover:border-slate-200">
                    <ChevronRight size={20} />
                </button>
                <button type="button" onClick={onClose} className="p-2 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-500 transition-colors ml-2">
                    <X size={20} />
                </button>
            </div>
        </div>

        {/* Calendar Grid */}
        <div className="p-4 overflow-y-auto">
            <div className="grid grid-cols-7 gap-1 mb-2">
                {['Pr', 'An', 'Tr', 'Ke', 'Pe', 'Še', 'Se'].map((day, i) => (
                    <div key={day} className={`text-center text-xs font-bold uppercase ${i >= 5 ? 'text-red-400' : 'text-slate-400'}`}>
                        {day}
                    </div>
                ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((day, idx) => (
                    <button
                        type="button"
                        key={day.toISOString()}
                        onClick={() => handleDateClick(day)}
                        className={getDayClasses(day)}
                    >
                        {getDate(day)}
                    </button>
                ))}
            </div>
            
            <div className="mt-4 flex items-center gap-2 text-xs text-slate-500 justify-center bg-slate-50 p-2 rounded-lg">
                <div className="w-3 h-3 bg-blue-600 rounded"></div> Pasirinkta
                <div className="w-3 h-3 bg-red-50 border border-red-100 rounded ml-2"></div> Šventė
                <div className="w-3 h-3 bg-slate-50 border border-slate-200 rounded ml-2"></div> Savaitgalis
            </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 flex justify-between items-center bg-slate-50">
            <div className="text-sm text-slate-600">
                {tempStart ? (
                        tempEnd ? (
                        <span className="font-medium text-blue-700">{format(tempStart, 'dd.MM.yyyy')} — {format(tempEnd, 'dd.MM.yyyy')}</span>
                        ) : (
                        <span className="font-medium text-blue-700">{format(tempStart, 'dd.MM.yyyy')}</span>
                        )
                ) : (
                    <span className="text-slate-400 italic">Nepasirinkta</span>
                )}
            </div>
            <button 
                type="button"
                onClick={confirmSelection}
                disabled={!tempStart}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg font-semibold text-sm flex items-center gap-2 transition-all shadow-sm"
            >
                <Check size={16} /> Pasirinkti
            </button>
        </div>
      </div>
    </div>
  );
};
