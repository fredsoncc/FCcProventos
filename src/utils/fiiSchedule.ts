export interface FiiScheduleRule {
  ruleType: '5_bus_day' | '10_bus_day' | '13_bus_day' | '18_bus_day' | 'fixed_day';
  fixedPayDay?: number;
  baseDayRule: 'last_day_prev' | '15_curr' | '8_bus_day_curr' | '13_bus_day_curr' | '21_prev';
}

export const FII_RULES: Record<string, FiiScheduleRule> = {
  // 5º dia útil do mês de pagamento (ex: SPTW11, GARE11, VGHF11, VGIA11, EQIR11)
  SPTW11: { ruleType: '5_bus_day', baseDayRule: 'last_day_prev' },
  GARE11: { ruleType: '5_bus_day', baseDayRule: 'last_day_prev' },
  VGHF11: { ruleType: '5_bus_day', baseDayRule: 'last_day_prev' },
  VGIA11: { ruleType: '5_bus_day', baseDayRule: 'last_day_prev' },
  EQIR11: { ruleType: '5_bus_day', baseDayRule: 'last_day_prev' },
  RZAG11: { ruleType: '5_bus_day', baseDayRule: 'last_day_prev' },

  // VGIR11 (Valora RE III): Data com no 8º dia útil e pagamento no 13º dia útil
  VGIR11: { ruleType: '13_bus_day', baseDayRule: '8_bus_day_curr' },

  // Dia fixo ou especial
  COIN11: { ruleType: 'fixed_day', fixedPayDay: 10, baseDayRule: '21_prev' },
  APTO11: { ruleType: 'fixed_day', fixedPayDay: 20, baseDayRule: 'last_day_prev' },
  CPTS11: { ruleType: 'fixed_day', fixedPayDay: 18, baseDayRule: 'last_day_prev' },
  SNAG11: { ruleType: 'fixed_day', fixedPayDay: 25, baseDayRule: '15_curr' },
  SNEL11: { ruleType: 'fixed_day', fixedPayDay: 25, baseDayRule: '15_curr' },
  SNCI11: { ruleType: 'fixed_day', fixedPayDay: 25, baseDayRule: '15_curr' },
  XPML11: { ruleType: 'fixed_day', fixedPayDay: 25, baseDayRule: 'last_day_prev' },

  // 18º dia útil com data com no 13º dia útil do mês corrente (ex: BTAL11 / BTG Agro)
  BTAL11: { ruleType: '18_bus_day', baseDayRule: '13_bus_day_curr' },

  // 10º dia útil do mês (ex: MXRF11, TGAR11, JURO11, KNCR11, VINO11, etc.)
  MXRF11: { ruleType: '10_bus_day', baseDayRule: 'last_day_prev' },
  TGAR11: { ruleType: '10_bus_day', baseDayRule: 'last_day_prev' },
  JURO11: { ruleType: '10_bus_day', baseDayRule: 'last_day_prev' },
  KNCR11: { ruleType: '10_bus_day', baseDayRule: 'last_day_prev' },
  KNRI11: { ruleType: '10_bus_day', baseDayRule: 'last_day_prev' },
  KNSC11: { ruleType: '10_bus_day', baseDayRule: 'last_day_prev' },
  HGLG11: { ruleType: '10_bus_day', baseDayRule: 'last_day_prev' },
  HGRU11: { ruleType: '10_bus_day', baseDayRule: 'last_day_prev' },
  BTLG11: { ruleType: '10_bus_day', baseDayRule: 'last_day_prev' },
  VISC11: { ruleType: '10_bus_day', baseDayRule: 'last_day_prev' },
  VINO11: { ruleType: '10_bus_day', baseDayRule: 'last_day_prev' },
  PVBI11: { ruleType: '10_bus_day', baseDayRule: 'last_day_prev' },
  RBRR11: { ruleType: '10_bus_day', baseDayRule: 'last_day_prev' },
  TRXF11: { ruleType: '10_bus_day', baseDayRule: 'last_day_prev' },
  XPLG11: { ruleType: '10_bus_day', baseDayRule: 'last_day_prev' },
  ALZR11: { ruleType: '10_bus_day', baseDayRule: 'last_day_prev' },
  HSML11: { ruleType: '10_bus_day', baseDayRule: 'last_day_prev' },
  MALL11: { ruleType: '10_bus_day', baseDayRule: 'last_day_prev' },
  JSRE11: { ruleType: '10_bus_day', baseDayRule: 'last_day_prev' }
};

export function getNthBusinessDay(year: number, month: number, n: number): number {
  let count = 0;
  let day = 1;
  const daysInMonth = new Date(year, month, 0).getDate();
  while (day <= daysInMonth) {
    const dayOfWeek = new Date(year, month - 1, day).getDay(); // 0 = Sun, 6 = Sat
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      count++;
      if (count === n) {
        return day;
      }
    }
    day++;
  }
  return n;
}

export function getFiiSchedule(ticker: string, monthYear: string, referenceDate: Date = new Date()) {
  const [yearStr, monthStr] = monthYear.split('-');
  const year = parseInt(yearStr, 10) || 2026;
  const month = parseInt(monthStr, 10) || 8;

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const currentMonthName = monthNames[month - 1];
  const prevMonthIndex = month === 1 ? 11 : month - 2;
  const prevMonthName = monthNames[prevMonthIndex];

  const prevMonthNum = month === 1 ? 12 : month - 1;
  const prevYearNum = month === 1 ? year - 1 : year;
  const lastDayOfPrevMonth = new Date(prevYearNum, prevMonthNum, 0).getDate();

  const formattedTicker = ticker.trim().toUpperCase();
  const rule = FII_RULES[formattedTicker] || { ruleType: '10_bus_day', baseDayRule: 'last_day_prev' };

  let payDayNum = 15;
  if (rule.ruleType === '5_bus_day') {
    payDayNum = getNthBusinessDay(year, month, 5);
  } else if (rule.ruleType === '10_bus_day') {
    payDayNum = getNthBusinessDay(year, month, 10);
  } else if (rule.ruleType === '13_bus_day') {
    payDayNum = getNthBusinessDay(year, month, 13);
  } else if (rule.ruleType === '18_bus_day') {
    payDayNum = getNthBusinessDay(year, month, 18);
  } else if (rule.ruleType === 'fixed_day') {
    const rawFixedDay = rule.fixedPayDay || 20;
    const daysInMonth = new Date(year, month, 0).getDate();
    let targetDay = Math.min(rawFixedDay, daysInMonth);
    const dayOfWeek = new Date(year, month - 1, targetDay).getDay(); // 0 = Sun, 6 = Sat
    if (dayOfWeek === 6) { // Sábado -> próximo dia útil (Segunda-feira)
      targetDay = Math.min(targetDay + 2, daysInMonth);
    } else if (dayOfWeek === 0) { // Domingo -> próximo dia útil (Segunda-feira)
      targetDay = Math.min(targetDay + 1, daysInMonth);
    }
    payDayNum = targetDay;
  }

  let baseDateFormatted = `${lastDayOfPrevMonth} de ${prevMonthName}`;
  let baseDayNum = lastDayOfPrevMonth;
  let baseMonthNum = prevMonthNum;
  let baseYearNum = prevYearNum;

  if (rule.baseDayRule === '21_prev') {
    baseDateFormatted = `21 de ${prevMonthName}`;
    baseDayNum = 21;
    baseMonthNum = prevMonthNum;
    baseYearNum = prevYearNum;
  } else if (rule.baseDayRule === '15_curr') {
    const fifteenthDate = new Date(year, month - 1, 15);
    let effectiveBaseDay = 15;
    if (fifteenthDate.getDay() === 6) { // Sábado -> antecipa para sexta-feira dia 14
      effectiveBaseDay = 14;
    } else if (fifteenthDate.getDay() === 0) { // Domingo -> antecipa para sexta-feira dia 13
      effectiveBaseDay = 13;
    }
    baseDateFormatted = `${effectiveBaseDay} de ${currentMonthName}`;
    baseDayNum = effectiveBaseDay;
    baseMonthNum = month;
    baseYearNum = year;
  } else if (rule.baseDayRule === '8_bus_day_curr') {
    const eighthBusDay = getNthBusinessDay(year, month, 8);
    baseDateFormatted = `${eighthBusDay} de ${currentMonthName}`;
    baseDayNum = eighthBusDay;
    baseMonthNum = month;
    baseYearNum = year;
  } else if (rule.baseDayRule === '13_bus_day_curr') {
    const thirteenthBusDay = getNthBusinessDay(year, month, 13);
    baseDateFormatted = `${thirteenthBusDay} de ${currentMonthName}`;
    baseDayNum = thirteenthBusDay;
    baseMonthNum = month;
    baseYearNum = year;
  }

  // Determine status based on current reference date (today)
  const refYear = referenceDate.getFullYear();
  const refMonth = referenceDate.getMonth() + 1;
  const refDay = referenceDate.getDate();
  const refHour = referenceDate.getHours();

  const todayAtMidnight = new Date(refYear, refMonth - 1, refDay);
  const payDateAtMidnight = new Date(year, month - 1, payDayNum);
  const baseDateAtMidnight = new Date(baseYearNum, baseMonthNum - 1, baseDayNum);
  const diffMs = payDateAtMidnight.getTime() - todayAtMidnight.getTime();
  const daysRemaining = Math.round(diffMs / (1000 * 60 * 60 * 24));

  // Anúncio/Informe CVM já foi protocolado se a Data-Com já passou ou se o provento já foi pago
  const hasAnnounced = (year < refYear || (year === refYear && month < refMonth)) ||
                       todayAtMidnight.getTime() >= baseDateAtMidnight.getTime();

  let status: 'RECEBIDO' | 'A RECEBER' = 'A RECEBER';

  if (year < refYear || (year === refYear && month < refMonth)) {
    status = 'RECEBIDO';
  } else if (year === refYear && month === refMonth) {
    if (payDayNum < refDay) {
      status = 'RECEBIDO';
    } else if (payDayNum === refDay) {
      // No dia do pagamento: antes das 08:00 fica "Paga hoje" (A RECEBER); a partir das 08:00 vira RECEBIDO
      if (refHour >= 8) {
        status = 'RECEBIDO';
      } else {
        status = 'A RECEBER';
      }
    } else {
      status = 'A RECEBER';
    }
  } else {
    status = 'A RECEBER';
  }

  let statusLabel = 'RECEBIDO';
  if (status === 'A RECEBER') {
    if (daysRemaining === 0) {
      statusLabel = 'Paga hoje';
    } else if (daysRemaining === 1) {
      statusLabel = 'Em 1 dia';
    } else if (daysRemaining > 1) {
      statusLabel = `Em ${daysRemaining} dias`;
    } else {
      statusLabel = 'Recebido';
    }
  }

  return {
    dataPagamento: `${payDayNum} de ${currentMonthName}`,
    dataBase: baseDateFormatted,
    status,
    payDayNum,
    baseDayNum,
    hasAnnounced,
    daysRemaining,
    statusLabel
  };
}

// Backward compatibility alias
export function getFiiScheduleDates(ticker: string, monthYear: string) {
  const schedule = getFiiSchedule(ticker, monthYear);
  return {
    dataPagamento: schedule.dataPagamento,
    dataBase: schedule.dataBase
  };
}


