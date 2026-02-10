// schema/user.ts
import { sqliteTable, text, integer, real, index, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { id } from '../utils/id';
import { defineRelations } from 'drizzle-orm';

export const users = sqliteTable('users', {
  id: text('id').primaryKey().$defaultFn(() => id()),

  name: text('name').notNull(),
  email: text('email').notNull(),
  password: text('password').notNull(),
  apiKeyHash: text('api_key').notNull(),

  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const integrations = sqliteTable('integrations', {
  id: text('id').primaryKey().$defaultFn(() => id()),

  vendor: text({ enum: ['withings'] }).notNull(),
  accessToken: text('access_token').notNull(),
  refreshToken: text('refresh_token').notNull(),
  externalUserId: text('external_user_id').notNull(),
  scope: text('scope').notNull(),
  expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),

  userId: text('user_id').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const relations = defineRelations({ users, integrations }, (r) => ({
	users: {
		integrations: r.many.integrations({
			from: r.users.id,
			to: r.integrations.userId,
      alias: 'user_integrations',
		}),
	}
}))

export const macrofactorDaily = sqliteTable('macrofactor_daily', {
  id: text('id').primaryKey().$defaultFn(() => id()),

  date: integer({ mode: 'timestamp' }).notNull(),

  expenditure: real('expenditure'),
  trendWeightKg: real('trend_weight_kg'),
  weightKg: real('weight_kg'),
  caloriesKcal: real('calories_kcal'),
  proteinG: real('protein_g'),
  fatG: real('fat_g'),
  carbsG: real('carbs_g'),
  targetCaloriesKcal: real('target_calories_kcal'),
  targetProteinG: real('target_protein_g'),
  targetFatG: real('target_fat_g'),
  targetCarbsG: real('target_carbs_g'),
  steps: real('step'),
  alcoholG: real('alcohol_g'),
  b12CobalaminMcg: real('b12_cobalamin_mcg'),
  b1ThiamineMg: real('b1_thiamine_mg'),
  b2RiboflavinMg: real('b2_riboflavin_mg'),
  b3NiacinMg: real('b3_niacin_mg'),
  b5PantothenicAcidMg: real('b5_pantothenic_acid_mg'),
  b6PyridoxineMg: real('b6_pyridoxine_mg'),
  caffeineMg: real('caffeine_mg'),
  calciumMg: real('calcium_mg'),
  cholesterolMg: real('cholesterol_mg'),
  cholineMg: real('choline_mg'),
  copperMg: real('copper_mg'),
  cysteineG: real('cysteine_g'),
  monounsaturatedFatG: real('monounsaturated_fat_g'),
  polyunsaturatedFatG: real('polyunsaturated_fat_g'),
  saturatedFatG: real('saturated_fat_g'),
  transFatG: real('trans_fat_g'),
  fiberG: real('fiber_g'),
  folateMcg: real('folate_mcg'),
  histidineG: real('histidine_g'),
  ironMg: real('iron_mg'),
  isoleucineG: real('isoleucine_g'),
  leucineG: real('leucine_g'),
  lysineG: real('lysine_g'),
  magnesiumMg: real('magnesium_mg'),
  manganeseMg: real('manganese_mg'),
  methionineG: real('methionine_g'),
  omega3AlaG: real('omega3_ala_g'),
  omega3DhaG: real('omega3_dha_g'),
  omega3EpaG: real('omega3_epa_g'),
  omega3G: real('omega3_g'),
  omega6G: real('omega6_g'),
  phenylalanineG: real('phenylalanine_g'),
  phosphorusMg: real('phosphorus_mg'),
  potassiumMg: real('potassium_mg'),
  seleniumMcg: real('selenium_mcg'),
  sodiumMg: real('sodium_mg'),
  starchG: real('starch_g'),
  sugarsG: real('sugars_g'),
  sugarsAddedG: real('sugars_added_g'),
  threonineG: real('threonine_g'),
  tryptophanG: real('tryptophan_g'),
  tyrosineG: real('tyrosine_g'),
  valineG: real('valine_g'),
  vitaminAMcg: real('vitamin_a_mcg'),
  vitaminCMg: real('vitamin_c_mg'),
  vitaminDMcg: real('vitamin_d_mcg'),
  vitaminEMg: real('vitamin_e_mg'),
  vitaminKMcg: real('vitamin_k_mcg'),
  waterG: real('water_g'),
  zincMg: real('zinc_mg'),

  importedAt: integer('imported_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
  raw: text('raw', { mode: "json" }),
}, (t) => [
  index('idx_date').on(t.date),
]);

// // --- NARROW TABLE: Withings, Manual, Other Sources ---
// export const observations = sqliteTable('observations', {
//   id: integer('id').primaryKey({ autoIncrement: true }),

//   // Temporal
//   observedAt: text('observed_at').notNull(), // ISO timestamp from source
//   date: text('date').notNull(), // '2025-01-15' for easy joining with macrofactor

//   // The EAV structure
//   type: text('type').notNull(), // 'weight', 'body_fat_pct', 'systolic_bp', 'heart_rate'
//   value: real('value').notNull(),
//   unit: text('unit').notNull(), // 'kg', '%', 'mmHg', 'bpm'

//   // Provenance (critical for MacroFactor vs Withings conflicts)
//   source: text('source').notNull(), // 'macrofactor_scale', 'withings', 'manual', 'garmin'
//   sourceDeviceId: text('source_device_id'), // Withings scale ID, etc.

//   // Flexible metadata (Withings body composition, etc.)
//   metadata: text('metadata', { mode: 'json' }).$type<{
//     bodyFatMass?: number;
//     muscleMass?: number;
//     boneMass?: number;
//     hydration?: number;
//     // ... arbitrary fields per source
//   }>(),

//   createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
// }, (table) => ({
//   // Common query patterns
//   dateTypeIdx: index('idx_date_type').on(table.date, table.type),
//   sourceIdx: index('idx_source').on(table.source),
//   typeObservedIdx: index('idx_type_observed').on(table.type, table.observedAt),
// }));

// // --- DERIVED ANALYSIS (Materialized/cache table) ---
// export const analysisDaily = sqliteTable('analysis_daily', {
//   date: text('date').primaryKey(),

//   // Calorie math
//   calorieDeficit: real('calorie_deficit'), // expenditure - calories
//   adherencePercent: real('adherence_percent'), // (calories / target) * 100

//   // Weight deltas (computed from trend_weight_kg)
//   weightChange7d: real('weight_change_7d'),
//   weightChange30d: real('weight_change_30d'),

//   // Protein quality
//   proteinPerKg: real('protein_per_kg'), // protein / trend_weight

//   // Source priority flag (for canonical weight selection)
//   canonicalWeightSource: text('canonical_weight_source'), // 'withings' or 'macrofactor_trend'

//   computedAt: integer('computed_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
// });
