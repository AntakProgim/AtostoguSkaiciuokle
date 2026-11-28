import { addDays, isSameDay, isWeekend, format, parseISO, startOfYear, endOfYear, eachDayOfInterval, isWithinInterval, startOfDay } from 'date-fns';
import { lt } from 'date-fns/locale';

// Helper to calculate Catholic Easter Date
function getEasterDate(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

export interface HolidayInfo {
  date: Date;
  name: string;
}

export const getLithuanianHolidaysData = (year: number): HolidayInfo[] => {
  const fixedHolidays = [
    { date: `${year}-01-01`, name: 'Naujieji metai' },
    { date: `${year}-02-16`, name: 'Valstybės atkūrimo diena' },
    { date: `${year}-03-11`, name: 'Nepriklausomybės atkūrimo diena' },
    { date: `${year}-05-01`, name: 'Tarptautinė darbo diena' },
    { date: `${year}-06-24`, name: 'Joninės (Rasos)' },
    { date: `${year}-07-06`, name: 'Karaliaus Mindaugo karūnavimo diena' },
    { date: `${year}-08-15`, name: 'Žolinė' },
    { date: `${year}-11-01`, name: 'Visų šventųjų diena' },
    { date: `${year}-11-02`, name: 'Vėlinės' },
    { date: `${year}-12-24`, name: 'Kūčios' },
    { date: `${year}-12-25`, name: 'Kalėdos (1 d.)' },
    { date: `${year}-12-26`, name: 'Kalėdos (2 d.)' },
  ].map(h => ({ date: parseISO(h.date), name: h.name }));

  const easterSunday = getEasterDate(year);
  const easterMonday = addDays(easterSunday, 1);

  // Mother's Day: First Sunday of May
  const mayFirst = new Date(year, 4, 1); // Month is 0-indexed
  const dayOfWeekMay1 = mayFirst.getDay(); // 0 = Sun
  const mothersDay = addDays(mayFirst, dayOfWeekMay1 === 0 ? 0 : 7 - dayOfWeekMay1);

  // Father's Day: First Sunday of June
  const juneFirst = new Date(year, 5, 1);
  const dayOfWeekJun1 = juneFirst.getDay();
  const fathersDay = addDays(juneFirst, dayOfWeekJun1 === 0 ? 0 : 7 - dayOfWeekJun1);

  return [
    ...fixedHolidays,
    { date: easterSunday, name: 'Velykos' },
    { date: easterMonday, name: 'Velykų antroji diena' },
    { date: mothersDay, name: 'Motinos diena' },
    { date: fathersDay, name: 'Tėvo diena' }
  ];
};

export const getLithuanianHolidays = (year: number): Date[] => {
  return getLithuanianHolidaysData(year).map(h => h.date);
};

export const isWorkingDay = (date: Date): boolean => {
  if (isWeekend(date)) return false;
  
  const year = date.getFullYear();
  const holidays = getLithuanianHolidays(year);
  
  // Check if date is a holiday
  const isHoliday = holidays.some(h => isSameDay(h, date));
  return !isHoliday;
};

export const calculateWorkingDays = (startStr: string, endStr: string): number => {
  const start = startOfDay(parseISO(startStr));
  const end = startOfDay(parseISO(endStr));
  
  if (start > end) return 0;

  const days = eachDayOfInterval({ start, end });
  return days.filter(isWorkingDay).length;
};

export const formatDateLT = (dateStr: string): string => {
  if (!dateStr) return '';
  return format(parseISO(dateStr), 'yyyy.MM.dd', { locale: lt });
};