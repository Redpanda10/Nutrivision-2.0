// Replace these with your actual keys
const CLARIFAI_API_KEY = 'NEW_KEY';
const USDA_API_KEY = 'OLD_KEY';

// --- Image Recognition Service (Clarifai) ---

/**
 * Identifies food items in an image using the Clarifai Food Recognition Model.
 * @param {string} base64Image - Base64 encoded string of the image.
 * @returns {Promise<Array<string>>} - A list of identified food item names.
 */
export const identifyFoodFromImage = async (base64Image) => {
  const CLARIFAI_URL = "https://api.clarifai.com/v2/models/food-item-recognition/outputs";

  try {
    const response = await fetch(CLARIFAI_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Key ${CLARIFAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: [
          {
            data: {
              image: {
                base64: base64Image,
              },
            },
          },
        ],
      }),
    });

    const data = await response.json();
    
    if (data.status.code !== 10000) {
      throw new Error(`Clarifai API Error: ${data.status.description}`);
    }

    // Extract the top 5 concepts (food names) with high confidence
    const concepts = data.outputs[0].data.concepts;
    const foodItems = concepts
      .filter(c => c.value > 0.8) // Only include items with > 80% confidence
      .slice(0, 5)
      .map(c => c.name);
      
    return foodItems;

  } catch (error) {
    console.error("Error identifying food:", error);
    // Return a default error or empty array if API fails
    return []; 
  }
};


// --- Nutrient Data Service (USDA) ---

/**
 * Searches the USDA FoodData Central API for nutrient details of a food item.
 * @param {string} foodName - The name of the food (e.g., 'Apple').
 * @returns {Promise<object | null>} - An object with {calories, protein, carbs, fat} per 100g.
 */
export const getNutrientsPer100g = async (foodName) => {
  const USDA_SEARCH_URL = `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${USDA_API_KEY}&query=${foodName}`;

  try {
    const response = await fetch(USDA_SEARCH_URL);
    const data = await response.json();

    // 1. Get the best match (the first result)
    const topFoodMatch = data.foods?.[0];

    if (!topFoodMatch || !topFoodMatch.foodNutrients) {
      console.warn(`No nutrient data found for: ${foodName}`);
      return null;
    }

    // 2. Extract and map the required nutrients per 100g
    const nutrients = {};
    const nutrientMap = {
      'Energy': 'calories', // FDC nutrient name to our internal name
      'Protein': 'protein',
      'Carbohydrate, by difference': 'carbs',
      'Total lipid (fat)': 'fat',
    };

    topFoodMatch.foodNutrients.forEach(n => {
      const internalKey = nutrientMap[n.nutrientName];
      // FDC data is often per 100g
      if (internalKey) {
        nutrients[internalKey] = n.value;
      }
    });

    // Check if we found the basic macros
    if (nutrients.calories && nutrients.protein) {
      return nutrients;
    } else {
      console.warn(`Incomplete macro data for: ${foodName}`);
      return null;
    }

  } catch (error) {
    console.error("Error fetching USDA data:", error);
    return null;
  }
};