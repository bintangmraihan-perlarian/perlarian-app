// Function to get current week dates starting from Monday
export const getCurrentWeekDates = () => {
  const currentDate = new Date();
  const week = [];
  // Get Monday of current week (0 = Sunday, 1 = Monday, ..., 6 = Saturday)
  const dayOfWeek = currentDate.getDay(); // 0-6 (Sunday-Saturday)
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Adjust to get Monday
  const firstDayOfWeek = currentDate.getDate() + mondayOffset;
  
  for (let i = 0; i < 7; i++) {
    const date = new Date(currentDate);
    date.setDate(firstDayOfWeek + i);
    week.push(date);
  }
  
  return week;
};

// Function to get month dates arranged in weeks
export const getMonthDatesByWeeks = (year: number, month: number) => {
  // First day of the month
  const firstDay = new Date(year, month, 1);
  // Last day of the month
  const lastDay = new Date(year, month + 1, 0);
  
  // Days from previous month to show (adjust for Monday start)
  const firstDayOfWeek = firstDay.getDay(); // 0 = Sunday, 1 = Monday, etc.
  const prevMonthDays = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1; // Adjust for Monday start
  
  // Days from next month to show
  const totalDays = prevMonthDays + lastDay.getDate();
  const nextMonthDays = Math.ceil(totalDays / 7) * 7 - totalDays;
  
  const weeks = [];
  let currentWeek = [];
  
  // Previous month days
  const prevMonthLastDay = new Date(year, month, 0).getDate();
  for (let i = prevMonthDays; i > 0; i--) {
    const date = new Date(year, month - 1, prevMonthLastDay - i + 1);
    currentWeek.push({ date, isCurrentMonth: false });
    
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }
  
  // Current month days
  for (let i = 1; i <= lastDay.getDate(); i++) {
    const date = new Date(year, month, i);
    currentWeek.push({ date, isCurrentMonth: true });
    
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }
  
  // Next month days
  for (let i = 1; i <= nextMonthDays; i++) {
    const date = new Date(year, month + 1, i);
    currentWeek.push({ date, isCurrentMonth: false });
    
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }
  
  // Add last week if it's not complete
  if (currentWeek.length > 0) {
    weeks.push(currentWeek);
  }
  
  return weeks;
};
