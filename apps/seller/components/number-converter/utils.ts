function getStartAndEndDateInUTC(): { startDate: string; endDate: string } {
  const currentDate = new Date();

  // Set start of the day (00:00:00.000 UTC)
  const startDate = new Date(Date.UTC(
    currentDate.getUTCFullYear(),
    currentDate.getUTCMonth(),
    currentDate.getUTCDate(),
    0, 0, 0, 0
  )).toISOString();

  // Set end of the day (23:59:59.999 UTC)
  const endDate = new Date(Date.UTC(
    currentDate.getUTCFullYear(),
    currentDate.getUTCMonth(),
    currentDate.getUTCDate(),
    23, 59, 59, 999
  )).toISOString();

  return { startDate, endDate };
}
  function getCurrentDateInUTC(): string {
    const currentDate = new Date();
    const isoDateToday = currentDate.toISOString();
    return isoDateToday;
  }
  function getCurrentMonthDates(): { startDate: string; endDate: string } {
  const currentDate = new Date();
  
  // Calculate the start of the current month
  const currentMonthStart = new Date(Date.UTC(currentDate.getUTCFullYear(), currentDate.getUTCMonth(), 1));
  
  // Calculate the end of the current month
  const currentMonthEnd = new Date(Date.UTC(currentDate.getUTCFullYear(), currentDate.getUTCMonth() + 1, 0, 23, 59, 59, 999));
  
  const isoFormat = (date: Date) => date.toISOString(); // Function to format date to ISO

  return {
    startDate: isoFormat(currentMonthStart),
    endDate: isoFormat(currentMonthEnd),
  };
}
  function getCurrentWeekDates(): { startDate: string; endDate: string } {
    const currentDate = new Date();
    const currentDay = currentDate.getUTCDay();
    const diff =
      currentDate.getUTCDate() -
      currentDay +
      (currentDay === 1 ? 0 : currentDay === 0 ? -6 : 1);
    const startOfWeek = new Date(
      Date.UTC(currentDate.getUTCFullYear(), currentDate.getUTCMonth(), diff)
    );
    const endOfWeek = new Date(
      Date.UTC(currentDate.getUTCFullYear(), currentDate.getUTCMonth(), diff + 6)
    ); // Add 6 days for end of week
  
    const isoFormat = (date: Date) => date.toISOString();
  
    return {
      startDate: isoFormat(startOfWeek),
      endDate: isoFormat(endOfWeek),
    };
  }
  function getNextWeekDates(): { startDate: string; endDate: string } {
    const currentDate = new Date();
    const currentDayOfWeek = currentDate.getUTCDay(); // 0 is Sunday, 1 is Monday, ..., 6 is Saturday
  
    // Calculate the number of days until the start of the next week
    const daysUntilNextWeek = currentDayOfWeek === 0 ? 7 : 7 - currentDayOfWeek;
  
    // Calculate the start of the next week
    const nextWeekStart = new Date(
      currentDate.getTime() + daysUntilNextWeek * 24 * 60 * 60 * 1000
    );
  
    // Calculate the end of the next week
    const nextWeekEnd = new Date(
      nextWeekStart.getTime() + 6 * 24 * 60 * 60 * 1000
    );
  
    // Convert dates to UTC
    nextWeekStart.setUTCHours(0, 0, 0, 0);
    nextWeekEnd.setUTCHours(23, 59, 59, 999);
  
    const isoFormat = (date: Date) => date.toISOString(); // Function to format date to ISO
  
    return {
      startDate: isoFormat(nextWeekStart),
      endDate: isoFormat(nextWeekEnd),
    };
  }
  function getLastMonthDates(): { startDate: string; endDate: string } {
    const currentDate = new Date();
  
    // Create a date object for the first day of the current month
    const firstDayOfCurrentMonth = new Date(
      Date.UTC(currentDate.getUTCFullYear(), currentDate.getUTCMonth(), 1)
    );
  
    // Subtract one day to get the last day of the previous month
    const lastDayOfPreviousMonth = new Date(firstDayOfCurrentMonth.getTime() - 1);
  
    // Create a date object for the first day of the previous month
    const firstDayOfPreviousMonth = new Date(
      Date.UTC(
        lastDayOfPreviousMonth.getUTCFullYear(),
        lastDayOfPreviousMonth.getUTCMonth(),
        1
      )
    );
  
    // Set the time to UTC midnight for the start date
    firstDayOfPreviousMonth.setUTCHours(0, 0, 0, 0);
  
    // Set the time to the end of the day in UTC for the end date
    lastDayOfPreviousMonth.setUTCHours(23, 59, 59, 999);
  
    const isoFormat = (date: Date) => date.toISOString(); // Function to format date to ISO
  
    return {
      startDate: isoFormat(firstDayOfPreviousMonth),
      endDate: isoFormat(lastDayOfPreviousMonth),
    };
  }
  function getLast6MonthsDates(): { startDate: string; endDate: string } {
    const currentDate = new Date();
  
    // Create a date object for the first day of the current month
    const firstDayOfCurrentMonth = new Date(
      Date.UTC(currentDate.getUTCFullYear(), currentDate.getUTCMonth(), 1)
    );
  
    // Subtract 6 months to get the first day of the month 6 months ago
    const firstDayOf6MonthsAgo = new Date(
      Date.UTC(
        firstDayOfCurrentMonth.getUTCFullYear(),
        firstDayOfCurrentMonth.getUTCMonth() - 6,
        1
      )
    );
  
    // Subtract one day to get the last day of the previous month
    const lastDayOfLastMonth = new Date(firstDayOfCurrentMonth.getTime() - 1);
  
    // Set the time to UTC midnight for the start date
    firstDayOf6MonthsAgo.setUTCHours(0, 0, 0, 0);
  
    // Set the time to the end of the day in UTC for the end date
    lastDayOfLastMonth.setUTCHours(23, 59, 59, 999);
  
    const isoFormat = (date: Date) => date.toISOString(); // Function to format date to ISO
  
    return {
      startDate: isoFormat(firstDayOf6MonthsAgo),
      endDate: isoFormat(lastDayOfLastMonth),
    };
  }
  function getLastYearDates(): { startDate: string; endDate: string } {
    const currentDate = new Date();
  
    // Create a date object for the first day of the current year
    const firstDayOfCurrentYear = new Date(
      Date.UTC(currentDate.getUTCFullYear(), 0, 1)
    );
  
    // Subtract one year to get the first day of the last year
    const firstDayOfLastYear = new Date(
      Date.UTC(firstDayOfCurrentYear.getUTCFullYear() - 1, 0, 1)
    );
  
    // Subtract one day to get the last day of the last year
    const lastDayOfLastYear = new Date(firstDayOfCurrentYear.getTime() - 1);
  
    // Set the time to UTC midnight for the start date
    firstDayOfLastYear.setUTCHours(0, 0, 0, 0);
  
    // Set the time to the end of the day in UTC for the end date
    lastDayOfLastYear.setUTCHours(23, 59, 59, 999);
  
    const isoFormat = (date: Date) => date.toISOString(); // Function to format date to ISO
  
    return {
      startDate: isoFormat(firstDayOfLastYear),
      endDate: isoFormat(lastDayOfLastYear),
    };
  }
  
  export const isoDateToday = getCurrentDateInUTC();
  export const ThisWeekDate = getCurrentWeekDates();
  export const ThisNextWeekDate = getNextWeekDates();
  export const ThisPrevMonth = getLastMonthDates();
  export const ThisPrev6Month = getLast6MonthsDates();
  export const ThisPrevYear = getLastYearDates();
  export const ThisMonthDate=getCurrentMonthDates()
  export const isCurrentday = getStartAndEndDateInUTC();
  