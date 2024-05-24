function getCurrentDateInUTC(): string {
  const currentDate = new Date();
  const isoDateToday = currentDate.toISOString(); 
  return isoDateToday;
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
function getNextWeekDates(): { startDate: string, endDate: string } {
    const currentDate = new Date();
    const currentDayOfWeek = currentDate.getUTCDay(); // 0 is Sunday, 1 is Monday, ..., 6 is Saturday

    // Calculate the number of days until the start of the next week
    const daysUntilNextWeek = currentDayOfWeek === 0 ? 7 : 7 - currentDayOfWeek;

    // Calculate the start of the next week
    const nextWeekStart = new Date(currentDate.getTime() + daysUntilNextWeek * 24 * 60 * 60 * 1000);

    // Calculate the end of the next week
    const nextWeekEnd = new Date(nextWeekStart.getTime() + 6 * 24 * 60 * 60 * 1000);

    // Convert dates to UTC
    nextWeekStart.setUTCHours(0, 0, 0, 0);
    nextWeekEnd.setUTCHours(23, 59, 59, 999);

    const isoFormat = (date: Date) => date.toISOString(); // Function to format date to ISO

    return {
        startDate: isoFormat(nextWeekStart),
        endDate: isoFormat(nextWeekEnd),
    };
}
export const isoDateToday = getCurrentDateInUTC();
export const ThisWeekDate = getCurrentWeekDates();
export const ThisNextWeekDate = getNextWeekDates();
