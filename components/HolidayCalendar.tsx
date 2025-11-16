
import React, { useState, useMemo } from 'react';
import { 
  format, 
  eachDayOfInterval, 
  startOfMonth, 
  endOfMonth, 
  getDay, 
  isSameDay, 
  isWeekend,
  addMonths,
  startOfYear
} from 'date-fns';
import { lt } from 'date-fns/locale';
import { getLithuanianHolidaysData } from '../utils/dateUtils';
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';

export const HolidayCalendar: React.FC = () => {
  const [year, setYear] = useState(new Date().getFullYear());

  const holidays = useMemo(() => getLithuanianHolidaysData(year), [year]);

  const months = useMemo(() => {
    const yearStart = startOfYear(new Date(year, 0, 1));
    return Array.from({ length: 12 }).map((_, i) => addMonths(yearStart, i));
  }, [year]);

  const getDayClass = (date: Date) => {
    const isHoliday = holidays.some(h => isSameDay(h.date, date));
    const isWknd = isWeekend(date);

    if (isHoliday) return 'bg-red-100 text-red-700 font-bold border-red-200 ring-1 ring-red-200';
    if (isWknd) return 'bg-slate-50 text-slate-400';
    return 'text-slate-700 hover:bg-blue-50';
  };

  const getHolidayName = (date: Date) => {
    return holidays.find(h => isSameDay(h.date, date))?.name;
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
      <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <CalendarDays className="text-blue-600" size={24} />
          Šventinių dienų kalendorius
        </h2>
        
        <div className="flex items-center bg-slate-100 rounded-lg p-1">
          <button 
            onClick={() => setYear(y => y - 1)}
            className="p-2 hover:bg-white hover:shadow-sm rounded-md transition-all text-slate-600"
            title="Ankstesni metai"
          >
            <ChevronLeft size={20} />
          </button>
          <span className="px-4 font-bold text-slate-800 w-20 text-center select-none">
            {year}
          </span>
          <button 
            onClick={() => setYear(y => y + 1)}
            className="p-2 hover:bg-white hover:shadow-sm rounded-md transition-all text-slate-600"
            title="Kiti metai"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mb-6 text-xs sm:text-sm px-1">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-100 border border-red-200 rounded ring-1 ring-red-200"></div>
          <span className="text-slate-600">Šventinė diena</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-slate-50 border border-slate-200 rounded"></div>
          <span className="text-slate-600">Savaitgalis</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 border border-slate-200 rounded bg-white"></div>
          <span className="text-slate-600">Darbo diena</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {months.map((monthDate) => {
          const daysInMonth = eachDayOfInterval({
            start: startOfMonth(monthDate),
            end: endOfMonth(monthDate)
          });
          
          // Calculate padding for start of month (Monday start)
          const startDay = getDay(startOfMonth(monthDate));
          const padding = (startDay + 6) % 7; 

          return (
            <div key={monthDate.toString()} className="border border-slate-100 rounded-lg p-3">
              <h3 className="text-center font-bold text-slate-700 mb-2 capitalize border-b border-slate-100 pb-2">
                {format(monthDate, 'LLLL', { locale: lt })}
              </h3>
              
              {/* Weekday Headers */}
              <div className="grid grid-cols-7 gap-1 mb-1 text-center">
                {['Pr', 'An', 'Tr', 'Ke', 'Pe', 'Še', 'Se'].map((d, i) => (
                  <span key={d} className={`text-[10px] font-semibold uppercase ${i >= 5 ? 'text-red-400' : 'text-slate-400'}`}>
                    {d}
                  </span>
                ))}
              </div>

              {/* Days Grid */}
              <div className="grid grid-cols-7 gap-1 text-center">
                {Array.from({ length: padding }).map((_, i) => (
                  <div key={`pad-${i}`} />
                ))}
                
                {daysInMonth.map(date => {
                  const holidayName = getHolidayName(date);
                  return (
                    <div 
                      key={date.toISOString()}
                      className={`
                        h-8 text-xs rounded flex items-center justify-center relative group cursor-default transition-colors
                        ${getDayClass(date)}
                      `}
                    >
                      {format(date, 'd')}
                      {holidayName && (
                        <div className="hidden group-hover:block absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-10 w-40 p-2 bg-slate-800 text-white text-[11px] rounded shadow-lg text-center pointer-events-none leading-tight">
                          {holidayName}
                          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800"></div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
