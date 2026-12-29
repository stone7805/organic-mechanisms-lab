/* ==========================================================================
   Unified Chemistry Curriculum Registry
   Aggregates Foundations + Mechanism Modules 1–8
   Normalizes step stage fields so both `step.stage.*` and top-level
   `step.atoms / bonds / arrows / annotations / halos` work seamlessly.
   ========================================================================== */

import { FOUNDATION_MODULES } from './foundations.js';
import { MECHANISMS_PART1 } from './mechanisms_1.js';
import { MECHANISMS_PART2 } from './mechanisms_2.js';

function normalizeStep(step) {
  const stage = step.stage || {
    atoms: step.atoms || [],
    bonds: step.bonds || [],
    arrows: step.arrows || [],
    annotations: step.annotations || [],
    halos: step.halos || []
  };
  return {
    ...step,
    stage,
    atoms: step.atoms ?? stage.atoms ?? [],
    bonds: step.bonds ?? stage.bonds ?? [],
    arrows: step.arrows ?? stage.arrows ?? [],
    annotations: step.annotations ?? stage.annotations ?? [],
    halos: step.halos ?? stage.halos ?? []
  };
}

function normalizeQuizQuestion(q) {
  const options = Array.isArray(q.options) ? q.options : [];
  const optionItems = options.map((opt, idx) => {
    if (opt && typeof opt === 'object') {
      return {
        id: opt.id || `${q.id}-opt-${idx}`,
        text: String(opt.text ?? ''),
        originalIndex: idx
      };
    }
    return {
      id: `${q.id}-opt-${idx}`,
      text: String(opt ?? ''),
      originalIndex: idx
    };
  });
  const correctOptionId =
    q.correctOptionId ||
    (optionItems[q.correctIndex] ? optionItems[q.correctIndex].id : null);
  return {
    ...q,
    optionItems,
    correctOptionId
  };
}

function normalizeModule(mod) {
  return {
    ...mod,
    steps: Array.isArray(mod.steps) ? mod.steps.map(normalizeStep) : [],
    quiz: Array.isArray(mod.quiz) ? mod.quiz.map(normalizeQuizQuestion) : []
  };
}

export const ALL_MODULES = [
  ...FOUNDATION_MODULES,
  ...MECHANISMS_PART1,
  ...MECHANISMS_PART2
].map(normalizeModule);

export const MODULE_MAP = Object.fromEntries(
  ALL_MODULES.map((mod) => [mod.id, mod])
);

export function getModuleById(id) {
  return MODULE_MAP[id] || null;
}

export function getAdjacentModules(id) {
  const index = ALL_MODULES.findIndex((mod) => mod.id === id);
  if (index === -1) {
    return { prev: null, next: null };
  }
  return {
    prev: index > 0 ? ALL_MODULES[index - 1] : null,
    next: index < ALL_MODULES.length - 1 ? ALL_MODULES[index + 1] : null
  };
}

export const CATEGORIES = Array.from(
  new Set(ALL_MODULES.map((mod) => mod.category))
);
