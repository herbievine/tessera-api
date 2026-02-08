
import { Hono } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { db } from '../db/index.ts'
import * as schema from '../db/schema.ts'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'

dayjs.extend(utc)

const app = new Hono()

// export const entities = [
//   'weight',
//   'calories',
//   'protein',
//   'fat',
//   'carbs',
//   'targetCaloriesKcal',
//   'targetProtein',
//   'targetFat',
//   'targetCarbs',
//   'steps',
//   'alcohol',
//   'b12Cobalamin',
//   'b1Thiamine',
//   'b2Riboflavin',
//   'b3Niacin',
//   'b5PantothenicAcid',
//   'b6Pyridoxine',
//   'caffeine',
//   'calcium',
//   'cholesterol',
//   'choline',
//   'copper',
//   'cysteine',
//   'monounsaturatedFat',
//   'polyunsaturatedFat',
//   'saturatedFat',
//   'transFat',
//   'fiber',
//   'folate',
//   'histidine',
//   'iron',
//   'isoleucine',
//   'leucine',
//   'lysine',
//   'magnesium',
//   'manganese',
//   'methionine',
//   'omega3Ala',
//   'omega3Dha',
//   'omega3Epa',
//   'omega3',
//   'omega6',
//   'phenylalanine',
//   'phosphorus',
//   'potassium',
//   'selenium',
//   'sodium',
//   'starch',
//   'sugars',
//   'sugarsAdded',
//   'threonine',
//   'tryptophan',
//   'tyrosine',
//   'valine',
//   'vitaminA',
//   'vitaminC',
//   'vitaminD',
//   'vitaminE',
//   'vitaminK',
//   'water',
//   'zinc',
// ] as const

export const entityMap = {
  weight: {
    key: 'weightKg',
    unit: 'kg'
  },
  calories: {
    key: 'caloriesKcal',
    unit: 'kcal'
  },
  protein: {
    key: 'proteinG',
    unit: 'g'
  },
  fat: {
    key: 'fatG',
    unit: 'g'
  },
  carbs: {
    key: 'carbsG',
    unit: 'g'
  },
  targetCaloriesKcal: {
    key: 'targetCaloriesKcal',
    unit: 'kcal'
  },
  targetProtein: {
    key: 'targetProteinG',
    unit: 'g'
  },
  targetFat: {
    key: 'targetFatG',
    unit: 'g'
  },
  targetCarbs: {
    key: 'targetCarbsG',
    unit: 'g'
  },
  steps: {
    key: 'steps',
    unit: 'step'
  },
  alcohol: {
    key: 'alcoholG',
    unit: 'g'
  },
  b12Cobalamin: {
    key: 'b12CobalaminMcg',
    unit: 'mcg'
  },
  b1Thiamine: {
    key: 'b1ThiamineMg',
    unit: 'mg'
  },
  b2Riboflavin: {
    key: 'b2RiboflavinMg',
    unit: 'mg'
  },
  b3Niacin: {
    key: 'b3NiacinMg',
    unit: 'mg'
  },
  b5PantothenicAcid: {
    key: 'b5PantothenicAcidMg',
    unit: 'mg'
  },
  b6Pyridoxine: {
    key: 'b6PyridoxineMg',
    unit: 'mg'
  },
  caffeine: {
    key: 'caffeineMg',
    unit: 'mg'
  },
  calcium: {
    key: 'calciumMg',
    unit: 'mg'
  },
  cholesterol: {
    key: 'cholesterolMg',
    unit: 'mg'
  },
  choline: {
    key: 'cholineMg',
    unit: 'mg'
  },
  copper: {
    key: 'copperMg',
    unit: 'mg'
  },
  cysteine: {
    key: 'cysteineG',
    unit: 'g'
  },
  monounsaturatedFat: {
    key: 'monounsaturatedFatG',
    unit: 'g'
  },
  polyunsaturatedFat: {
    key: 'polyunsaturatedFatG',
    unit: 'g'
  },
  saturatedFat: {
    key: 'saturatedFatG',
    unit: 'g'
  },
  transFat: {
    key: 'transFatG',
    unit: 'g'
  },
  fiber: {
    key: 'fiberG',
    unit: 'g'
  },
  folate: {
    key: 'folateMcg',
    unit: 'mcg'
  },
  histidine: {
    key: 'histidineG',
    unit: 'g'
  },
  iron: {
    key: 'ironMg',
    unit: 'mg'
  },
  isoleucine: {
    key: 'isoleucineG',
    unit: 'g'
  },
  leucine: {
    key: 'leucineG',
    unit: 'g'
  },
  lysine: {
    key: 'lysineG',
    unit: 'g'
  },
  magnesium: {
    key: 'magnesiumMg',
    unit: 'mg'
  },
  manganese: {
    key: 'manganeseMg',
    unit: 'mg'
  },
  methionine: {
    key: 'methionineG',
    unit: 'g'
  },
  omega3Ala: {
    key: 'omega3AlaG',
    unit: 'g'
  },
  omega3Dha: {
    key: 'omega3DhaG',
    unit: 'g'
  },
  omega3Epa: {
    key: 'omega3EpaG',
    unit: 'g'
  },
  omega3: {
    key: 'omega3G',
    unit: 'g'
  },
  omega6: {
    key: 'omega6G',
    unit: 'g'
  },
  phenylalanine: {
    key: 'phenylalanineG',
    unit: 'g'
  },
  phosphorus: {
    key: 'phosphorusMg',
    unit: 'mg'
  },
  potassium: {
    key: 'potassiumMg',
    unit: 'mg'
  },
  selenium: {
    key: 'seleniumMcg',
    unit: 'mcg'
  },
  sodium: {
    key: 'sodiumMg',
    unit: 'mg'
  },
  starch: {
    key: 'starchG',
    unit: 'g'
  },
  sugars: {
    key: 'sugarsG',
    unit: 'g'
  },
  sugarsAdded: {
    key: 'sugarsAddedG',
    unit: 'g'
  },
  threonine: {
    key: 'threonineG',
    unit: 'g'
  },
  tryptophan: {
    key: 'tryptophanG',
    unit: 'g'
  },
  tyrosine: {
    key: 'tyrosineG',
    unit: 'g'
  },
  valine: {
    key: 'valineG',
    unit: 'g'
  },
  vitaminA: {
    key: 'vitaminAMcg',
    unit: 'mcg'
  },
  vitaminC: {
    key: 'vitaminCMg',
    unit: 'mg'
  },
  vitaminD: {
    key: 'vitaminDMcg',
    unit: 'mcg'
  },
  vitaminE: {
    key: 'vitaminEMg',
    unit: 'mg'
  },
  vitaminK: {
    key: 'vitaminKMcg',
    unit: 'mcg'
  },
  water: {
    key: 'waterG',
    unit: 'g'
  },
  zinc: {
    key: 'zincMg',
    unit: 'mg'
  },
} as const

export const entities = Object.keys(entityMap) as (keyof typeof entityMap)[];

app.get('/:entity', async (c) => {
  const entity = c.req.param('entity') as keyof typeof entityMap;

  if (!(entity in entityMap)) {
    throw new HTTPException(404)
  }

  const data = await db
    .select({
      date: schema.macrofactorDaily.date,
      [entity]: schema.macrofactorDaily[entityMap[entity].key]
    })
    .from(schema.macrofactorDaily)

  return c.json(data.map(item => ({
    date: item.date,
    label: entity,
    value: item[entity],
    unit: entityMap[entity].unit,
  })))
})

export default app
