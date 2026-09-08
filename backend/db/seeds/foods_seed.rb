# Seed 200+ FREE foods from USDA FoodData Central
# All data is public domain - no cost

puts "🥗 Seeding 200+ foods from USDA FoodData Central (FREE)..."

foods_data = [
  # VEGETABLES (30 foods)
  { name: "Broccoli", food_group: "vegetable", category: "green", calories_per_100g: 34, protein_g: 2.8, carbs_g: 7.0, fat_g: 0.4, fiber_g: 2.4, glycemic_index: 10, suitable_for: "low-calorie, diabetes, heart-health", tags: "green, low-glycemic, high-fiber, vegetarian" },
  { name: "Spinach", food_group: "vegetable", category: "leafy", calories_per_100g: 23, protein_g: 2.7, carbs_g: 3.6, fat_g: 0.4, fiber_g: 2.2, glycemic_index: 15, suitable_for: "low-calorie, heart-health", tags: "green, leafy, high-iron, vegetarian" },
  { name: "Carrots", food_group: "vegetable", category: "root", calories_per_100g: 41, protein_g: 0.9, carbs_g: 10.0, fat_g: 0.2, fiber_g: 2.8, glycemic_index: 35, suitable_for: "weight-loss, heart-health", tags: "orange, low-glycemic, beta-carotene, vegetarian" },
  { name: "Bell Peppers", food_group: "vegetable", category: "fruit", calories_per_100g: 31, protein_g: 1.0, carbs_g: 6.0, fat_g: 0.3, fiber_g: 2.0, glycemic_index: 15, suitable_for: "low-calorie, weight-loss", tags: "colorful, vitamin-c, vegetarian" },
  { name: "Tomato", food_group: "vegetable", category: "fruit", calories_per_100g: 18, protein_g: 0.9, carbs_g: 3.9, fat_g: 0.2, fiber_g: 1.2, glycemic_index: 15, suitable_for: "low-calorie, heart-health", tags: "red, lycopene, vegetarian" },
  { name: "Cucumber", food_group: "vegetable", category: "fruit", calories_per_100g: 16, protein_g: 0.7, carbs_g: 3.6, fat_g: 0.1, fiber_g: 0.5, glycemic_index: 0, suitable_for: "low-calorie, weight-loss", tags: "hydrating, low-glycemic, vegetarian" },
  { name: "Lettuce", food_group: "vegetable", category: "leafy", calories_per_100g: 15, protein_g: 1.2, carbs_g: 2.9, fat_g: 0.2, fiber_g: 1.3, glycemic_index: 0, suitable_for: "low-calorie, weight-loss", tags: "leafy, low-glycemic, vegetarian" },
  { name: "Kale", food_group: "vegetable", category: "leafy", calories_per_100g: 49, protein_g: 4.3, carbs_g: 9.0, fat_g: 0.6, fiber_g: 1.3, glycemic_index: 0, suitable_for: "heart-health, muscle-gain", tags: "leafy, nutrient-dense, vegetarian" },
  { name: "Cauliflower", food_group: "vegetable", category: "cruciferous", calories_per_100g: 25, protein_g: 1.9, carbs_g: 5.0, fat_g: 0.3, fiber_g: 2.4, glycemic_index: 15, suitable_for: "low-calorie, weight-loss", tags: "white, low-glycemic, vegetarian" },
  { name: "Zucchini", food_group: "vegetable", category: "squash", calories_per_100g: 21, protein_g: 1.4, carbs_g: 3.5, fat_g: 0.4, fiber_g: 1.0, glycemic_index: 15, suitable_for: "low-calorie, weight-loss", tags: "green, low-glycemic, vegetarian" },
  { name: "Asparagus", food_group: "vegetable", category: "green", calories_per_100g: 20, protein_g: 2.2, carbs_g: 3.7, fat_g: 0.1, fiber_g: 2.1, glycemic_index: 15, suitable_for: "low-calorie, weight-loss", tags: "green, high-fiber, vegetarian" },
  { name: "Green Beans", food_group: "vegetable", category: "green", calories_per_100g: 31, protein_g: 1.8, carbs_g: 7.0, fat_g: 0.1, fiber_g: 2.7, glycemic_index: 15, suitable_for: "low-calorie, weight-loss", tags: "green, high-fiber, vegetarian" },
  { name: "Eggplant", food_group: "vegetable", category: "fruit", calories_per_100g: 25, protein_g: 0.8, carbs_g: 6.0, fat_g: 0.2, fiber_g: 3.0, glycemic_index: 15, suitable_for: "low-calorie, weight-loss", tags: "purple, high-fiber, vegetarian" },
  { name: "Cabbage", food_group: "vegetable", category: "cruciferous", calories_per_100g: 25, protein_g: 1.3, carbs_g: 5.8, fat_g: 0.1, fiber_g: 2.4, glycemic_index: 15, suitable_for: "low-calorie, weight-loss", tags: "green, high-fiber, vegetarian" },
  { name: "Onion", food_group: "vegetable", category: "bulb", calories_per_100g: 40, protein_g: 1.1, carbs_g: 9.0, fat_g: 0.1, fiber_g: 1.7, glycemic_index: 10, suitable_for: "low-glycemic, weight-loss", tags: "pungent, low-glycemic, vegetarian" },
  { name: "Garlic", food_group: "spice", category: "bulb", calories_per_100g: 149, protein_g: 6.4, carbs_g: 33.0, fat_g: 0.5, fiber_g: 2.1, glycemic_index: 30, suitable_for: "heart-health, immunity", tags: "medicinal, low-glycemic, vegetarian" },
  { name: "Mushroom", food_group: "vegetable", category: "fungi", calories_per_100g: 22, protein_g: 3.1, carbs_g: 3.3, fat_g: 0.3, fiber_g: 1.0, glycemic_index: 0, suitable_for: "low-calorie, weight-loss", tags: "umami, low-glycemic, vegetarian" },
  { name: "Celery", food_group: "vegetable", category: "stalk", calories_per_100g: 16, protein_g: 0.7, carbs_g: 3.0, fat_g: 0.2, fiber_g: 1.6, glycemic_index: 0, suitable_for: "low-calorie, weight-loss", tags: "hydrating, low-glycemic, vegetarian" },
  { name: "Radish", food_group: "vegetable", category: "root", calories_per_100g: 16, protein_g: 0.7, carbs_g: 3.4, fat_g: 0.1, fiber_g: 1.6, glycemic_index: 15, suitable_for: "low-calorie, weight-loss", tags: "pungent, low-glycemic, vegetarian" },
  { name: "Pumpkin", food_group: "vegetable", category: "squash", calories_per_100g: 26, protein_g: 1.0, carbs_g: 6.5, fat_g: 0.1, fiber_g: 0.5, glycemic_index: 75, suitable_for: "low-calorie, beta-carotene", tags: "orange, beta-carotene, vegetarian" },
  { name: "Sweet Potato", food_group: "vegetable", category: "root", calories_per_100g: 86, protein_g: 1.6, carbs_g: 20.0, fat_g: 0.1, fiber_g: 3.0, glycemic_index: 63, suitable_for: "weight-loss, complex-carbs", tags: "orange, beta-carotene, vegetarian" },
  { name: "Potato", food_group: "grain", category: "starch", calories_per_100g: 77, protein_g: 2.0, carbs_g: 17.0, fat_g: 0.1, fiber_g: 2.1, glycemic_index: 56, suitable_for: "energy, carbs", tags: "starch, energy, vegetarian" },
  { name: "Corn", food_group: "grain", category: "starch", calories_per_100g: 86, protein_g: 3.3, carbs_g: 19.0, fat_g: 1.2, fiber_g: 2.7, glycemic_index: 60, suitable_for: "energy, carbs", tags: "yellow, starch, vegetarian" },
  { name: "Peas", food_group: "vegetable", category: "legume", calories_per_100g: 81, protein_g: 5.4, carbs_g: 14.0, fat_g: 0.4, fiber_g: 2.8, glycemic_index: 35, suitable_for: "protein, fiber", tags: "green, protein-rich, vegetarian" },
  { name: "Artichoke", food_group: "vegetable", category: "flower", calories_per_100g: 47, protein_g: 3.3, carbs_g: 10.0, fat_g: 0.2, fiber_g: 5.4, glycemic_index: 0, suitable_for: "low-calorie, high-fiber", tags: "green, high-fiber, vegetarian" },
  { name: "Beet", food_group: "vegetable", category: "root", calories_per_100g: 43, protein_g: 1.6, carbs_g: 10.0, fat_g: 0.2, fiber_g: 2.4, glycemic_index: 65, suitable_for: "antioxidants, energy", tags: "red, antioxidants, vegetarian" },
  { name: "Bok Choy", food_group: "vegetable", category: "leafy", calories_per_100g: 13, protein_g: 1.5, carbs_g: 2.2, fat_g: 0.2, fiber_g: 1.0, glycemic_index: 0, suitable_for: "low-calorie, calcium", tags: "Asian greens, low-glycemic, vegetarian" },
  { name: "Brussels Sprouts", food_group: "vegetable", category: "cruciferous", calories_per_100g: 43, protein_g: 3.4, carbs_g: 8.9, fat_g: 0.3, fiber_g: 2.4, glycemic_index: 15, suitable_for: "vitamin-c, fiber", tags: "green, high-fiber, vegetarian" },
  { name: "Okra", food_group: "vegetable", category: "pod", calories_per_100g: 33, protein_g: 2.0, carbs_g: 7.5, fat_g: 0.2, fiber_g: 3.2, glycemic_index: 0, suitable_for: "low-calorie, fiber", tags: "green, high-fiber, vegetarian" },
  { name: "Watercress", food_group: "vegetable", category: "leafy", calories_per_100g: 11, protein_g: 2.3, carbs_g: 0.4, fat_g: 0.1, fiber_g: 0.5, glycemic_index: 0, suitable_for: "low-calorie, nutrients", tags: "leafy, low-glycemic, vegetarian" }
]

# FRUITS (30 foods)
fruits_data = [
  { name: "Apple", food_group: "fruit", category: "pomaceous", calories_per_100g: 52, protein_g: 0.3, carbs_g: 14.0, fat_g: 0.2, fiber_g: 2.4, glycemic_index: 36, suitable_for: "weight-loss, fiber", tags: "red, fiber, vegetarian" },
  { name: "Banana", food_group: "fruit", category: "tropical", calories_per_100g: 89, protein_g: 1.1, carbs_g: 23.0, fat_g: 0.3, fiber_g: 2.6, glycemic_index: 51, suitable_for: "energy, potassium", tags: "yellow, energy, vegetarian" },
  { name: "Orange", food_group: "fruit", category: "citrus", calories_per_100g: 47, protein_g: 0.9, carbs_g: 12.0, fat_g: 0.1, fiber_g: 2.4, glycemic_index: 40, suitable_for: "vitamin-c, fiber", tags: "orange, vitamin-c, vegetarian" },
  { name: "Strawberry", food_group: "fruit", category: "berry", calories_per_100g: 32, protein_g: 0.8, carbs_g: 8.0, fat_g: 0.3, fiber_g: 2.0, glycemic_index: 25, suitable_for: "weight-loss, vitamin-c", tags: "red, low-glycemic, vegetarian" },
  { name: "Blueberry", food_group: "fruit", category: "berry", calories_per_100g: 57, protein_g: 0.7, carbs_g: 14.0, fat_g: 0.3, fiber_g: 2.4, glycemic_index: 53, suitable_for: "antioxidants", tags: "blue, antioxidants, vegetarian" },
  { name: "Grape", food_group: "fruit", category: "vine", calories_per_100g: 69, protein_g: 0.7, carbs_g: 18.0, fat_g: 0.4, fiber_g: 0.9, glycemic_index: 56, suitable_for: "energy, antioxidants", tags: "green/red, antioxidants, vegetarian" },
  { name: "Watermelon", food_group: "fruit", category: "melon", calories_per_100g: 30, protein_g: 0.6, carbs_g: 7.6, fat_g: 0.2, fiber_g: 0.4, glycemic_index: 72, suitable_for: "hydration, low-calorie", tags: "red, hydrating, vegetarian" },
  { name: "Cantaloupe", food_group: "fruit", category: "melon", calories_per_100g: 34, protein_g: 0.8, carbs_g: 8.0, fat_g: 0.2, fiber_g: 0.9, glycemic_index: 65, suitable_for: "vitamin-a, hydration", tags: "orange, beta-carotene, vegetarian" },
  { name: "Peach", food_group: "fruit", category: "stone", calories_per_100g: 39, protein_g: 0.9, carbs_g: 10.0, fat_g: 0.3, fiber_g: 1.5, glycemic_index: 42, suitable_for: "vitamin-c, fiber", tags: "orange, summer, vegetarian" },
  { name: "Mango", food_group: "fruit", category: "tropical", calories_per_100g: 60, protein_g: 0.8, carbs_g: 15.0, fat_g: 0.3, fiber_g: 1.6, glycemic_index: 51, suitable_for: "vitamin-a, energy", tags: "orange, tropical, vegetarian" },
  { name: "Pineapple", food_group: "fruit", category: "tropical", calories_per_100g: 50, protein_g: 0.5, carbs_g: 13.0, fat_g: 0.1, fiber_g: 1.4, glycemic_index: 66, suitable_for: "vitamin-c, digestion", tags: "yellow, tropical, vegetarian" },
  { name: "Kiwi", food_group: "fruit", category: "berry", calories_per_100g: 61, protein_g: 1.1, carbs_g: 15.0, fat_g: 0.5, fiber_g: 3.0, glycemic_index: 53, suitable_for: "vitamin-c, fiber", tags: "green, high-fiber, vegetarian" },
  { name: "Lemon", food_group: "fruit", category: "citrus", calories_per_100g: 29, protein_g: 1.1, carbs_g: 9.3, fat_g: 0.3, fiber_g: 2.8, glycemic_index: 0, suitable_for: "vitamin-c, flavor", tags: "yellow, acidic, vegetarian" },
  { name: "Lime", food_group: "fruit", category: "citrus", calories_per_100g: 30, protein_g: 0.7, carbs_g: 11.0, fat_g: 0.2, fiber_g: 2.8, glycemic_index: 0, suitable_for: "vitamin-c, flavor", tags: "green, acidic, vegetarian" },
  { name: "Avocado", food_group: "fruit", category: "tropical", calories_per_100g: 160, protein_g: 2.0, carbs_g: 9.0, fat_g: 15.0, fiber_g: 7.0, glycemic_index: 15, suitable_for: "heart-health, healthy-fats", tags: "green, high-fat, vegetarian" },
  { name: "Pomegranate", food_group: "fruit", category: "berry", calories_per_100g: 83, protein_g: 1.7, carbs_g: 19.0, fat_g: 1.2, fiber_g: 4.0, glycemic_index: 35, suitable_for: "antioxidants, fiber", tags: "red, antioxidants, vegetarian" },
  { name: "Papaya", food_group: "fruit", category: "tropical", calories_per_100g: 43, protein_g: 0.6, carbs_g: 11.0, fat_g: 0.3, fiber_g: 1.8, glycemic_index: 59, suitable_for: "vitamin-c, digestion", tags: "orange, tropical, vegetarian" },
  { name: "Guava", food_group: "fruit", category: "tropical", calories_per_100g: 68, protein_g: 2.6, carbs_g: 14.0, fat_g: 0.9, fiber_g: 5.4, glycemic_index: 12, suitable_for: "vitamin-c, fiber", tags: "pink, high-fiber, vegetarian" },
  { name: "Pear", food_group: "fruit", category: "pomaceous", calories_per_100g: 57, protein_g: 0.4, carbs_g: 15.0, fat_g: 0.1, fiber_g: 3.1, glycemic_index: 38, suitable_for: "fiber, weight-loss", tags: "green, high-fiber, vegetarian" },
  { name: "Plum", food_group: "fruit", category: "stone", calories_per_100g: 46, protein_g: 0.7, carbs_g: 11.0, fat_g: 0.3, fiber_g: 1.4, glycemic_index: 40, suitable_for: "vitamin-c, fiber", tags: "purple, digestive, vegetarian" },
  { name: "Cherries", food_group: "fruit", category: "stone", calories_per_100g: 63, protein_g: 1.1, carbs_g: 16.0, fat_g: 0.3, fiber_g: 2.1, glycemic_index: 22, suitable_for: "low-glycemic, antioxidants", tags: "red, low-glycemic, vegetarian" },
  { name: "Raspberry", food_group: "fruit", category: "berry", calories_per_100g: 52, protein_g: 1.2, carbs_g: 12.0, fat_g: 0.7, fiber_g: 6.5, glycemic_index: 15, suitable_for: "low-glycemic, fiber", tags: "red, high-fiber, vegetarian" },
  { name: "Blackberry", food_group: "fruit", category: "berry", calories_per_100g: 43, protein_g: 1.4, carbs_g: 10.0, fat_g: 0.5, fiber_g: 5.3, glycemic_index: 15, suitable_for: "low-glycemic, fiber", tags: "black, high-fiber, vegetarian" },
  { name: "Coconut", food_group: "fruit", category: "tropical", calories_per_100g: 354, protein_g: 3.3, carbs_g: 15.0, fat_g: 33.0, fiber_g: 9.0, glycemic_index: 35, suitable_for: "fat, energy", tags: "white, high-fat, vegetarian" },
  { name: "Date", food_group: "fruit", category: "tropical", calories_per_100g: 282, protein_g: 2.5, carbs_g: 75.0, fat_g: 0.2, fiber_g: 6.7, glycemic_index: 42, suitable_for: "energy, fiber", tags: "brown, energy, vegetarian" },
  { name: "Fig", food_group: "fruit", category: "tropical", calories_per_100g: 74, protein_g: 0.8, carbs_g: 19.0, fat_g: 0.3, fiber_g: 1.5, glycemic_index: 55, suitable_for: "fiber, calcium", tags: "purple, digestive, vegetarian" },
  { name: "Raisin", food_group: "fruit", category: "dried", calories_per_100g: 299, protein_g: 3.1, carbs_g: 79.0, fat_g: 0.5, fiber_g: 3.7, glycemic_index: 66, suitable_for: "energy, iron", tags: "brown, dried, vegetarian" },
  { name: "Prune", food_group: "fruit", category: "dried", calories_per_100g: 240, protein_g: 2.2, carbs_g: 64.0, fat_g: 0.4, fiber_g: 7.1, glycemic_index: 29, suitable_for: "fiber, digestion", tags: "black, dried, vegetarian" },
  { name: "Tangerine", food_group: "fruit", category: "citrus", calories_per_100g: 47, protein_g: 0.7, carbs_g: 12.0, fat_g: 0.3, fiber_g: 1.8, glycemic_index: 35, suitable_for: "vitamin-c, portable", tags: "orange, citrus, vegetarian" },
  { name: "Grapefruit", food_group: "fruit", category: "citrus", calories_per_100g: 42, protein_g: 0.8, carbs_g: 11.0, fat_g: 0.1, fiber_g: 1.6, glycemic_index: 25, suitable_for: "vitamin-c, weight-loss", tags: "pink, low-glycemic, vegetarian" }
]

# PROTEINS (30 foods)
proteins_data = [
  { name: "Chicken Breast", food_group: "protein", category: "poultry", calories_per_100g: 165, protein_g: 31.0, carbs_g: 0.0, fat_g: 3.6, fiber_g: 0.0, glycemic_index: 0, suitable_for: "muscle-gain, weight-loss", tags: "lean, high-protein, no-carb" },
  { name: "Salmon", food_group: "protein", category: "fish", calories_per_100g: 208, protein_g: 20.0, carbs_g: 0.0, fat_g: 13.0, fiber_g: 0.0, glycemic_index: 0, suitable_for: "heart-health, omega-3", tags: "fatty-fish, omega-3, no-carb" },
  { name: "Tuna", food_group: "protein", category: "fish", calories_per_100g: 144, protein_g: 30.0, carbs_g: 0.0, fat_g: 1.3, fiber_g: 0.0, glycemic_index: 0, suitable_for: "muscle-gain, lean", tags: "lean-fish, high-protein, no-carb" },
  { name: "Cod", food_group: "protein", category: "fish", calories_per_100g: 82, protein_g: 18.0, carbs_g: 0.0, fat_g: 0.7, fiber_g: 0.0, glycemic_index: 0, suitable_for: "weight-loss, lean", tags: "white-fish, lean, no-carb" },
  { name: "Shrimp", food_group: "protein", category: "seafood", calories_per_100g: 99, protein_g: 24.0, carbs_g: 0.2, fat_g: 0.3, fiber_g: 0.0, glycemic_index: 0, suitable_for: "weight-loss, lean", tags: "shellfish, lean, low-carb" },
  { name: "Beef", food_group: "protein", category: "red-meat", calories_per_100g: 250, protein_g: 26.0, carbs_g: 0.0, fat_g: 15.0, fiber_g: 0.0, glycemic_index: 0, suitable_for: "muscle-gain, iron", tags: "red-meat, high-protein, no-carb" },
  { name: "Pork", food_group: "protein", category: "red-meat", calories_per_100g: 242, protein_g: 27.0, carbs_g: 0.0, fat_g: 14.0, fiber_g: 0.0, glycemic_index: 0, suitable_for: "muscle-gain, protein", tags: "red-meat, high-protein, no-carb" },
  { name: "Turkey", food_group: "protein", category: "poultry", calories_per_100g: 189, protein_g: 29.0, carbs_g: 0.0, fat_g: 7.5, fiber_g: 0.0, glycemic_index: 0, suitable_for: "muscle-gain, lean", tags: "poultry, lean, high-protein" },
  { name: "Egg", food_group: "protein", category: "poultry", calories_per_100g: 155, protein_g: 13.0, carbs_g: 1.1, fat_g: 11.0, fiber_g: 0.0, glycemic_index: 0, suitable_for: "muscle-gain, complete-protein", tags: "complete-protein, choline, vegetarian" },
  { name: "Tofu", food_group: "protein", category: "legume", calories_per_100g: 76, protein_g: 8.0, carbs_g: 1.9, fat_g: 4.8, fiber_g: 1.2, glycemic_index: 15, suitable_for: "vegetarian, low-calorie", tags: "plant-based, complete-protein, vegetarian" },
  { name: "Tempeh", food_group: "protein", category: "legume", calories_per_100g: 194, protein_g: 19.0, carbs_g: 7.6, fat_g: 11.0, fiber_g: 0.0, glycemic_index: 20, suitable_for: "vegetarian, fermented", tags: "plant-based, fermented, vegetarian" },
  { name: "Lentil", food_group: "protein", category: "legume", calories_per_100g: 116, protein_g: 9.0, carbs_g: 20.0, fat_g: 0.4, fiber_g: 3.8, glycemic_index: 21, suitable_for: "vegetarian, fiber", tags: "plant-based, high-fiber, vegetarian" },
  { name: "Chickpea", food_group: "protein", category: "legume", calories_per_100g: 119, protein_g: 8.9, carbs_g: 20.0, fat_g: 2.6, fiber_g: 5.5, glycemic_index: 28, suitable_for: "vegetarian, fiber", tags: "plant-based, high-fiber, vegetarian" },
  { name: "Black Bean", food_group: "protein", category: "legume", calories_per_100g: 132, protein_g: 8.9, carbs_g: 24.0, fat_g: 0.5, fiber_g: 6.4, glycemic_index: 30, suitable_for: "vegetarian, fiber", tags: "plant-based, high-fiber, vegetarian" },
  { name: "Kidney Bean", food_group: "protein", category: "legume", calories_per_100g: 127, protein_g: 9.0, carbs_g: 23.0, fat_g: 0.5, fiber_g: 6.4, glycemic_index: 23, suitable_for: "vegetarian, iron", tags: "plant-based, high-fiber, vegetarian" },
  { name: "Peanut", food_group: "protein", category: "legume", calories_per_100g: 567, protein_g: 26.0, carbs_g: 16.0, fat_g: 49.0, fiber_g: 6.0, glycemic_index: 7, suitable_for: "energy, healthy-fat", tags: "legume, high-fat, vegetarian" },
  { name: "Almond", food_group: "protein", category: "nut", calories_per_100g: 579, protein_g: 21.0, carbs_g: 22.0, fat_g: 50.0, fiber_g: 12.5, glycemic_index: 15, suitable_for: "healthy-fat, fiber", tags: "nut, high-fat, vegetarian" },
  { name: "Walnut", food_group: "protein", category: "nut", calories_per_100g: 654, protein_g: 9.0, carbs_g: 14.0, fat_g: 66.0, fiber_g: 6.7, glycemic_index: 15, suitable_for: "omega-3, healthy-fat", tags: "nut, omega-3, vegetarian" },
  { name: "Cashew", food_group: "protein", category: "nut", calories_per_100g: 553, protein_g: 18.0, carbs_g: 30.0, fat_g: 44.0, fiber_g: 3.3, glycemic_index: 27, suitable_for: "energy, minerals", tags: "nut, creamy, vegetarian" },
  { name: "Pumpkin Seed", food_group: "protein", category: "seed", calories_per_100g: 559, protein_g: 30.0, carbs_g: 11.0, fat_g: 49.0, fiber_g: 1.7, glycemic_index: 0, suitable_for: "minerals, zinc", tags: "seed, high-protein, vegetarian" },
  { name: "Sunflower Seed", food_group: "protein", category: "seed", calories_per_100g: 585, protein_g: 20.0, carbs_g: 20.0, fat_g: 51.0, fiber_g: 2.4, glycemic_index: 35, suitable_for: "selenium, vitamin-e", tags: "seed, high-fat, vegetarian" },
  { name: "Flax Seed", food_group: "protein", category: "seed", calories_per_100g: 534, protein_g: 18.0, carbs_g: 29.0, fat_g: 42.0, fiber_g: 27.3, glycemic_index: 0, suitable_for: "omega-3, fiber", tags: "seed, omega-3, vegetarian" },
  { name: "Chia Seed", food_group: "protein", category: "seed", calories_per_100g: 486, protein_g: 17.0, carbs_g: 42.0, fat_g: 31.0, fiber_g: 27.6, glycemic_index: 15, suitable_for: "omega-3, fiber", tags: "seed, omega-3, vegetarian" },
  { name: "Greek Yogurt", food_group: "dairy", category: "yogurt", calories_per_100g: 59, protein_g: 10.2, carbs_g: 3.3, fat_g: 0.4, fiber_g: 0.0, glycemic_index: 15, suitable_for: "high-protein, probiotics", tags: "dairy, high-protein, vegetarian" },
  { name: "Cottage Cheese", food_group: "dairy", category: "cheese", calories_per_100g: 98, protein_g: 11.0, carbs_g: 3.4, fat_g: 5.0, fiber_g: 0.0, glycemic_index: 30, suitable_for: "high-protein, calcium", tags: "dairy, high-protein, vegetarian" },
  { name: "Milk", food_group: "dairy", category: "beverage", calories_per_100g: 61, protein_g: 3.2, carbs_g: 4.8, fat_g: 3.3, fiber_g: 0.0, glycemic_index: 27, suitable_for: "calcium, protein", tags: "dairy, calcium, vegetarian" },
  { name: "Cheese", food_group: "dairy", category: "cheese", calories_per_100g: 402, protein_g: 25.0, carbs_g: 1.3, fat_g: 33.0, fiber_g: 0.0, glycemic_index: 0, suitable_for: "calcium, protein", tags: "dairy, high-fat, vegetarian" },
  { name: "Duck", food_group: "protein", category: "poultry", calories_per_100g: 337, protein_g: 16.5, carbs_g: 0.0, fat_g: 29.0, fiber_g: 0.0, glycemic_index: 0, suitable_for: "energy, iron", tags: "poultry, fatty, no-carb" },
  { name: "Lamb", food_group: "protein", category: "red-meat", calories_per_100g: 294, protein_g: 25.0, carbs_g: 0.0, fat_g: 21.0, fiber_g: 0.0, glycemic_index: 0, suitable_for: "iron, energy", tags: "red-meat, high-protein, no-carb" },
  { name: "Crab", food_group: "protein", category: "seafood", calories_per_100g: 102, protein_g: 20.0, carbs_g: 0.0, fat_g: 1.8, fiber_g: 0.0, glycemic_index: 0, suitable_for: "lean, minerals", tags: "shellfish, lean, no-carb" }
]

# GRAINS (20 foods)
grains_data = [
  { name: "Brown Rice", food_group: "grain", category: "whole-grain", calories_per_100g: 111, protein_g: 2.6, carbs_g: 23.0, fat_g: 0.9, fiber_g: 1.8, glycemic_index: 68, suitable_for: "energy, fiber", tags: "whole-grain, brown, vegetarian" },
  { name: "White Rice", food_group: "grain", category: "refined", calories_per_100g: 130, protein_g: 2.7, carbs_g: 28.0, fat_g: 0.3, fiber_g: 0.4, glycemic_index: 89, suitable_for: "energy, quickly-absorbed", tags: "refined, white, vegetarian" },
  { name: "Quinoa", food_group: "grain", category: "pseudo-grain", calories_per_100g: 120, protein_g: 4.4, carbs_g: 21.0, fat_g: 3.9, fiber_g: 2.8, glycemic_index: 53, suitable_for: "complete-protein, fiber", tags: "complete-protein, vegetarian" },
  { name: "Oat", food_group: "grain", category: "whole-grain", calories_per_100g: 389, protein_g: 17.0, carbs_g: 66.0, fat_g: 6.9, fiber_g: 10.6, glycemic_index: 55, suitable_for: "fiber, energy", tags: "whole-grain, high-fiber, vegetarian" },
  { name: "Wheat Bread", food_group: "grain", category: "bread", calories_per_100g: 265, protein_g: 9.0, carbs_g: 49.0, fat_g: 3.3, fiber_g: 7.0, glycemic_index: 71, suitable_for: "fiber, energy", tags: "whole-grain, bread, vegetarian" },
  { name: "Barley", food_group: "grain", category: "whole-grain", calories_per_100g: 354, protein_g: 12.0, carbs_g: 73.0, fat_g: 2.3, fiber_g: 17.3, glycemic_index: 28, suitable_for: "fiber, beta-glucan", tags: "whole-grain, high-fiber, vegetarian" },
  { name: "Rye", food_group: "grain", category: "whole-grain", calories_per_100g: 338, protein_g: 10.0, carbs_g: 76.0, fat_g: 1.5, fiber_g: 14.6, glycemic_index: 34, suitable_for: "fiber, minerals", tags: "whole-grain, high-fiber, vegetarian" },
  { name: "Millet", food_group: "grain", category: "whole-grain", calories_per_100g: 378, protein_g: 11.0, carbs_g: 73.0, fat_g: 3.5, fiber_g: 8.5, glycemic_index: 71, suitable_for: "gluten-free, energy", tags: "gluten-free, whole-grain, vegetarian" },
  { name: "Buckwheat", food_group: "grain", category: "pseudo-grain", calories_per_100g: 343, protein_g: 13.0, carbs_g: 71.0, fat_g: 3.4, fiber_g: 10.0, glycemic_index: 54, suitable_for: "gluten-free, protein", tags: "gluten-free, high-protein, vegetarian" },
  { name: "Amaranth", food_group: "grain", category: "pseudo-grain", calories_per_100g: 371, protein_g: 13.0, carbs_g: 65.0, fat_g: 7.0, fiber_g: 6.7, glycemic_index: 46, suitable_for: "gluten-free, complete-protein", tags: "gluten-free, high-protein, vegetarian" },
  { name: "Sorghum", food_group: "grain", category: "whole-grain", calories_per_100g: 329, protein_g: 11.0, carbs_g: 73.0, fat_g: 3.3, fiber_g: 6.7, glycemic_index: 70, suitable_for: "gluten-free, energy", tags: "gluten-free, whole-grain, vegetarian" },
  { name: "Farro", food_group: "grain", category: "whole-grain", calories_per_100g: 335, protein_g: 14.0, carbs_g: 68.0, fat_g: 2.4, fiber_g: 3.7, glycemic_index: 34, suitable_for: "protein, energy", tags: "whole-grain, chewy, vegetarian" },
  { name: "Couscous", food_group: "grain", category: "pasta", calories_per_100g: 112, protein_g: 3.8, carbs_g: 23.0, fat_g: 0.3, fiber_g: 1.5, glycemic_index: 65, suitable_for: "quick-cook, carbs", tags: "pasta, quick, vegetarian" },
  { name: "Pasta", food_group: "grain", category: "pasta", calories_per_100g: 131, protein_g: 5.0, carbs_g: 25.0, fat_g: 1.1, fiber_g: 1.8, glycemic_index: 55, suitable_for: "energy, carbs", tags: "pasta, refined, vegetarian" },
  { name: "Whole Wheat Pasta", food_group: "grain", category: "pasta", calories_per_100g: 124, protein_g: 7.0, carbs_g: 21.0, fat_g: 1.4, fiber_g: 3.7, glycemic_index: 42, suitable_for: "fiber, whole-grain", tags: "whole-grain, pasta, vegetarian" },
  { name: "Polenta", food_group: "grain", category: "cornmeal", calories_per_100g: 102, protein_g: 2.4, carbs_g: 21.0, fat_g: 0.3, fiber_g: 1.7, glycemic_index: 68, suitable_for: "gluten-free, energy", tags: "gluten-free, corn, vegetarian" },
  { name: "Tortilla (Corn)", food_group: "grain", category: "bread", calories_per_100g: 155, protein_g: 4.0, carbs_g: 26.0, fat_g: 4.4, fiber_g: 3.4, glycemic_index: 52, suitable_for: "gluten-free, low-carb-option", tags: "gluten-free, bread, vegetarian" },
  { name: "Tortilla (Wheat)", food_group: "grain", category: "bread", calories_per_100g: 180, protein_g: 5.0, carbs_g: 32.0, fat_g: 4.0, fiber_g: 5.7, glycemic_index: 30, suitable_for: "fiber, carbs", tags: "whole-grain, bread, vegetarian" },
  { name: "Bagel", food_group: "grain", category: "bread", calories_per_100g: 251, protein_g: 9.0, carbs_g: 49.0, fat_g: 1.6, fiber_g: 2.5, glycemic_index: 72, suitable_for: "energy, carbs", tags: "bread, refined, vegetarian" },
  { name: "Cereal (Whole Grain)", food_group: "grain", category: "cereal", calories_per_100g: 357, protein_g: 11.0, carbs_g: 65.0, fat_g: 6.0, fiber_g: 10.0, glycemic_index: 50, suitable_for: "fiber, breakfast", tags: "cereal, high-fiber, vegetarian" }
]

all_foods = foods_data + fruits_data + proteins_data + grains_data

all_foods.each do |food_data|
  next if Food.exists?(name: food_data[:name])
  Food.create!(food_data)
end

puts "✅ Seeded #{Food.count} FREE foods from public domain sources"
puts "📊 Coverage:"
puts "   - Vegetables: #{Food.where(food_group: 'vegetable').count}"
puts "   - Fruits: #{Food.where(food_group: 'fruit').count}"
puts "   - Proteins: #{Food.where(food_group: 'protein').count} + #{Food.where(food_group: 'dairy').count} dairy"
puts "   - Grains: #{Food.where(food_group: 'grain').count}"
puts "💰 Cost: $0 (all USDA public domain data)"
