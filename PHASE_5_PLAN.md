# Phase 5: Diet Guidance - FREE Implementation Plan

## Goal
Provide personalized meal plans and dietary recommendations based on health metrics, all using FREE resources.

## Free Data Sources

### 1. USDA FoodData Central (100% FREE)
- API: https://fdc.nal.usda.gov/api/
- 700,000+ foods with complete nutrition data
- Public domain - no cost
- No API key required (optional auth)

### 2. Open Recipes
- Open Recipe Database (free)
- Wikibooks cookbook (free)
- Generate recipes from free sources

### 3. Nutrition Database
- Seed 200 common foods with nutrition info
- Store locally in database
- Update periodically from USDA

## Implementation Strategy

### Phase 5A: Food Database (FREE)
1. Create `Food` model with:
   - name, calories, protein, carbs, fat, fiber
   - food_group, category
   - glycemic_index, suitable_for (diabetes, heart disease, etc.)

2. Seed 200 common foods:
   - Vegetables, fruits, proteins, grains, dairy
   - From USDA FoodData Central

3. Create `DietaryGoal` enum:
   - weight_loss, muscle_gain, blood_sugar_control, heart_health, general_wellness

### Phase 5B: Personalized Diet Plans (FREE)
1. Create `DietPlan` model (already exists)
   - user_id, health_condition, goal
   - daily_calories, macros (protein/carb/fat ratio)
   - restrictions (vegetarian, allergies, etc.)

2. Implement `DietPlanGenerator`:
   - Analyze health metrics (glucose, cholesterol, BP)
   - Determine dietary needs
   - Calculate macro targets
   - Generate meal suggestions

### Phase 5C: Meal Plan Service (FREE)
1. Create `MealPlanService`:
   - Generate 7-day meal plans
   - Balance nutrition (proteins, carbs, fats, fiber)
   - Stay within calorie targets
   - Match health goals

2. Implement `MealRecommender`:
   - Suggest meals based on:
     * Current health metrics
     * Dietary restrictions
     * User preferences
     * Seasonal availability

### Phase 5D: Diet Recommendations (FREE)
1. Connect to existing `HealthRecommendation` model
2. Add diet-specific recommendations:
   - For high glucose: low glycemic index foods
   - For high cholesterol: heart-healthy fats
   - For high BP: low sodium options
   - For weight loss: high protein, high fiber

### Phase 5E: Nutrition Tracking (FREE)
1. Create `NutritionLog` model:
   - Track meals eaten
   - Log calories, macros
   - Compare to daily targets

2. Implement progress tracking:
   - Weekly summary
   - Trend analysis
   - Goal achievement

## Database Schema (NEW)

### Foods Table
- id, name, food_group, category
- calories_per_100g, protein_g, carbs_g, fat_g, fiber_g
- glycemic_index, suitable_for (array)
- tags (array) - "vegetarian", "low-sodium", "high-protein", etc.

### DietPlans Table (Extend existing)
- user_id, family_member_id
- health_goal, daily_calories
- protein_target, carb_target, fat_target, fiber_target
- restrictions (vegetarian, allergies, etc.)
- active, created_at, updated_at

### MealPlans Table (NEW)
- diet_plan_id, start_date, end_date
- meals_for_week (array of meal IDs)

### Meals Table (NEW)
- id, name, description, cuisine
- calories, protein, carbs, fat, fiber
- ingredients (array of food_ids with quantities)
- preparation_time, difficulty_level
- tags (breakfast, lunch, dinner, snack, vegetarian, etc.)

### NutritionLogs Table (NEW)
- user_id, meal_id, date, time
- calories_consumed, protein, carbs, fat, fiber

## API Endpoints

### Meal Planning
- POST `/api/v1/diet-plans` - Create plan
- GET `/api/v1/diet-plans/:id` - View plan
- GET `/api/v1/diet-plans/:id/meals` - Get meal plan
- POST `/api/v1/meal-plans` - Generate weekly meal plan

### Food Database
- GET `/api/v1/foods` - Search foods (with filters)
- GET `/api/v1/foods/:id` - Food details with nutrition

### Nutrition Tracking
- POST `/api/v1/nutrition-logs` - Log a meal
- GET `/api/v1/nutrition-logs?date=2026-09-08` - Daily summary
- GET `/api/v1/nutrition-logs/weekly` - Weekly report

### Recommendations
- GET `/api/v1/diet-recommendations` - Personalized diet tips

## Implementation Order

1. Create Food model + seed 200 foods (~30 min)
2. Create Meal model + seed recipes (~30 min)
3. Create MealPlanService (~45 min)
4. Create DietPlanGenerator service (~30 min)
5. Create API endpoints (~30 min)
6. Create frontend pages (~60 min)
7. Add nutrition tracking (~30 min)
8. Testing & fixes (~30 min)

**Total Time: ~3.5 hours**

## Cost Analysis

- **Food Database**: $0 (USDA FoodData Central is free)
- **Recipe Data**: $0 (Creative Commons recipes)
- **API**: $0 (no external APIs needed)
- **Infrastructure**: $0 (uses existing database)
- **Libraries**: $0 (use existing stack)

**Total: $0**

## Frontend Components

1. **DietPlanPage** - View current diet plan
2. **MealPlanComponent** - Weekly meal calendar
3. **FoodSearchComponent** - Search foods database
4. **NutritionTrackerComponent** - Log meals
5. **DietRecommendationsComponent** - Personalized tips
6. **NutritionChartComponent** - Visual tracking

## Success Criteria

✅ Users can see personalized diet plans
✅ 200+ foods in database with nutrition info
✅ 7-day meal plans generated automatically
✅ Meals match user's health goals
✅ Nutrition tracking functional
✅ All FREE (no external APIs)
✅ Works offline (local food database)
