// Date formatting function to convert DD-MM-YYYY to "Rabu, 9 Sept 2025"
export const formatDate = (dateStr: string): string => {
  if (!dateStr) return '';
  
  // Indonesian day names
  const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  
  // Indonesian month names
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
  ];
  
  // Parse DD-MM-YYYY format
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  
  const day = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1; // JS months are 0-indexed
  const year = parseInt(parts[2], 10);
  
  // Create date object
  const date = new Date(year, month, day);
  
  // Format as "Rabu, 9 Sept 2025"
  const dayName = days[date.getDay()];
  const monthName = months[month];
  
  return `${dayName}, ${day} ${monthName} ${year}`;
};

// Format date as DD-MM-YYYY
export const formatDateForApi = (date: Date): string => {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

// Get start of week (Monday)
export const getStartOfWeek = (date: Date): Date => {
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1); // Adjust when Sunday
  return new Date(date.setDate(diff));
};

// Get end of week (Sunday)
export const getEndOfWeek = (date: Date): Date => {
  const start = getStartOfWeek(new Date(date));
  return new Date(start.setDate(start.getDate() + 6));
};
