import AsyncStorage from '@react-native-async-storage/async-storage';

// --- Helper Function ---
// Utility to get the current date string (e.g., '2025-11-29')
export const getCurrentDateKey = (date = new Date()) => {
  return date.toISOString().split('T')[0];
};

// --- CORE CRUD FUNCTIONS ---

/**
 * R (Read): Retrieves all log entries for a specific day.
 * @param {string} dateKey - The date string (YYYY-MM-DD).
 * @returns {Promise<Array>} - An array of log entries for that day, or an empty array.
 */
export const getDailyLog = async (dateKey) => {
  try {
    const jsonValue = await AsyncStorage.getItem(dateKey);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error('Error fetching daily log:', e);
    return []; 
  }
};

/**
 * C (Create): Adds a new food entry to the current day's log.
 * @param {object} newEntry - The food entry object (must include calculated nutrients).
 * @returns {Promise<void>}
 */
export const addLogEntry = async (newEntry) => {
  const dateKey = getCurrentDateKey();
  try {
    const currentLog = await getDailyLog(dateKey);
    const entryWithId = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      ...newEntry,
    };
    const newLog = [...currentLog, entryWithId];
    await AsyncStorage.setItem(dateKey, JSON.stringify(newLog));
  } catch (e) {
    console.error('Error adding log entry:', e);
  }
};

/**
 * U (Update): Modifies an existing log entry (e.g., changes serving size).
 * @param {string} dateKey - The date string (YYYY-MM-DD).
 * @param {string} entryId - The unique ID of the entry to modify.
 * @param {object} updatedFields - The fields to update in the entry.
 * @returns {Promise<boolean>}
 */
export const updateLogEntry = async (dateKey, entryId, updatedFields) => {
  try {
    const currentLog = await getDailyLog(dateKey);
    const updatedLog = currentLog.map(entry => 
      entry.id === entryId ? { ...entry, ...updatedFields } : entry
    );
    await AsyncStorage.setItem(dateKey, JSON.stringify(updatedLog));
    return true;
  } catch (e) {
    console.error('Error updating log entry:', e);
    return false;
  }
};


/**
 * D (Delete): Removes a log entry from the daily log.
 * @param {string} dateKey - The date string (YYYY-MM-DD).
 * @param {string} entryId - The unique ID of the entry to delete.
 * @returns {Promise<boolean>}
 */
export const deleteLogEntry = async (dateKey, entryId) => {
  try {
    const currentLog = await getDailyLog(dateKey);
    const newLog = currentLog.filter(entry => entry.id !== entryId);

    await AsyncStorage.setItem(dateKey, JSON.stringify(newLog));
    return true;
  } catch (e) {
    console.error('Error deleting log entry:', e);
    return false;
  }
};

// --- AGGREGATION FUNCTION ---

/**
 * Calculates the total nutrients for a given day.
 * @param {string} dateKey - The date string (YYYY-MM-DD).
 * @returns {Promise<object>} - Total nutrients object (e.g., {calories: 1500, protein: 75, ...}).
 */
export const getDailyTotals = async (dateKey = getCurrentDateKey()) => {
  const log = await getDailyLog(dateKey);

  const totals = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
  };

  log.forEach(entry => {
    if (entry.nutrients) {
      totals.calories += entry.nutrients.calories || 0;
      totals.protein += entry.nutrients.protein || 0;
      totals.carbs += entry.nutrients.carbs || 0;
      totals.fat += entry.nutrients.fat || 0;
    }
  });

  Object.keys(totals).forEach(key => {
    totals[key] = parseFloat(totals[key].toFixed(2));
  });

  return totals;
};