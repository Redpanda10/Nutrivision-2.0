/**
 * Scales a food item's nutrient data from a 100-gram basis
 * to the user-specified serving weight.
 *
 * @param {object} nutrientsPer100g - Object containing nutrient values per 100g.
 * @param {number} weightInGrams - The weight the user consumed.
 * @returns {object} - New object with calculated nutrient totals.
 */
export const calculateTotalNutrients = (nutrientsPer100g, weightInGrams) => {
  const scalingFactor = weightInGrams / 100;
  const calculatedNutrients = {};

  // Iterate over every nutrient key (calories, protein, carbs, etc.)
  for (const key in nutrientsPer100g) {
    if (typeof nutrientsPer100g[key] === 'number') {
      const calculatedValue = nutrientsPer100g[key] * scalingFactor;
      
      // Round to two decimal places for clean display
      calculatedNutrients[key] = parseFloat(calculatedValue.toFixed(2));
    }
  }

  return calculatedNutrients;
};