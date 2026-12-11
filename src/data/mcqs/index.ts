import { MCQ, UnitId } from '../../types/exam';
import { getGeneratedUnitMcqs } from './generator';
import { MCQS_PART_1 } from './part1';
import { MCQS_PART_2 } from './part2';
import { MCQS_PART_3 } from './part3';
import { MCQS_PART_4 } from './part4';
import { MCQS_PART_5 } from './part5';

export const ALL_UNIT_IDS: UnitId[] = [
  'unit-1',
  'unit-2',
  'unit-3',
  'unit-4',
  'unit-5',
  'unit-6',
  'unit-7',
  'unit-8',
  'unit-9',
  'unit-10',
  'unit-11',
];

// 440 hand-crafted conceptual & factual MCQs (40 per unit × 11 units)
export const CURATED_MCQS: MCQ[] = [
  ...MCQS_PART_1,
  ...MCQS_PART_2,
  ...MCQS_PART_3,
  ...MCQS_PART_4,
  ...MCQS_PART_5,
];

// Full 5,500-question bank: 500 MCQs per unit (40 curated conceptual + 460 parametric drill MCQs)
export const ALL_MCQS: MCQ[] = ALL_UNIT_IDS.flatMap((unitId) => [
  ...CURATED_MCQS.filter((q) => q.unitId === unitId),
  ...getGeneratedUnitMcqs(unitId, 460),
]);

export const MCQ_BY_ID: Record<string, MCQ> = Object.fromEntries(
  ALL_MCQS.map((q) => [q.id, q])
);
