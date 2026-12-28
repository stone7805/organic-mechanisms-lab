#!/usr/bin/env node
/**
 * Reaction Data Schema Validator & Google TTS Narration Script Exporter.
 *
 * Imports ALL_MODULES from ../js/data/index.js, validates full schema integrity
 * (unique step IDs, atom/bond/arrow/checkpoint references, 3-level narrations,
 * quiz integrity, and 3D stepProgressMap), normalizes organic chemistry symbols
 * into natural spoken Mandarin Chinese, and writes ../audio/scripts.json.
 *
 * Exits with non-zero status on any schema violation so CI catches bugs early.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALL_MODULES } from '../js/data/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_PATH = path.join(ROOT_DIR, 'audio', 'scripts.json');

const LEVELS = ['beginner', 'highschool', 'pro'];

/**
 * Normalizes chemical notation and symbols into natural spoken Mandarin Chinese
 * suitable for Google TTS (gTTS / Cloud TTS cmn-CN).
 * @param {string} raw
 * @returns {string}
 */
export function normalizeForChineseTTS(raw) {
  let text = String(raw ?? '').trim();

  const rules = [
    // Partial charges & transition state dagger
    [/δ\+|𝛿\+|δ⁺/g, '德尔塔正'],
    [/δ-|δ−|δ–|𝛿-|δ⁻/g, '德尔塔负'],
    [/过渡态\s*[（(]?\s*‡\s*[)）]?/g, '过渡态'],
    [/‡/g, '过渡态'],

    // Ions & complexes (longer patterns first)
    [/FeBr₄⁻/g, '四溴合铁负离子'],
    [/FeBr₃/g, '三溴化铁'],
    [/H₃O⁺/g, '水合氢离子'],
    [/HO⁻|OH⁻/g, '氢氧根离子'],
    [/H⁺/g, '氢离子'],
    [/Br⁻/g, '溴负离子'],
    [/Br⁺/g, '溴正离子'],
    [/Cl⁻/g, '氯负离子'],
    [/Cl•|Cl·/g, '氯自由基'],
    [/•CH₃|·CH₃|CH₃•|CH₃·/g, '甲基自由基'],
    [/CH₃⁺/g, '甲基碳正离子'],

    // Unambiguous locant pronunciation (avoid "2-溴丙烷" sounding like "二溴丙烷")
    [/2-溴丙烷[（(]\s*溴连在\s*2\s*号碳上\s*[)）]/g, '溴连在二号碳上的溴丙烷'],
    [/2-溴丙烷/g, '溴连在二号碳上的溴丙烷'],
    [/2-溴丁烷/g, '溴连在二号碳上的溴丁烷'],

    // Common molecules & formulas
    [/CH₃COOH/g, '乙酸'],
    [/CH₃CH₂OH|C₂H₅OH/g, '乙醇'],
    [/CH₃OH/g, '甲醇'],
    [/CH₃Br/g, '溴甲烷'],
    [/CH₃Cl/g, '一氯甲烷'],
    [/CH₄/g, '甲烷'],
    [/C₂H₄/g, '乙烯'],
    [/C₆H₆/g, '苯'],
    [/H₂SO₄/g, '硫酸'],
    [/H₂O/g, '水'],
    [/HBr/g, '溴化氢'],
    [/HCl/g, '氯化氢'],
    [/Cl₂/g, '氯气'],
    [/Br₂/g, '溴分子'],

    // Covalent bonds
    [/C=O/g, '碳氧双键'],
    [/C=C/g, '碳碳双键'],
    [/C[–—-]Br/g, '碳溴键'],
    [/C[–—-]Cl/g, '碳氯键'],
    [/C[–—-]O/g, '碳氧键'],
    [/C[–—-]H/g, '碳氢键'],
    [/C[–—-]C/g, '碳碳键'],
    [/O[–—-]H/g, '氧氢键'],
    [/H[–—-]Br/g, '氢溴键'],
    [/Cl[–—-]Cl/g, '氯氯键'],
    [/Br[–—-]Br/g, '溴溴键'],

    // Mechanism abbreviations & hybridization
    [/SₑAr|SEAr/g, '芳香亲电取代'],
    [/\bS[Nn]2\b|Sₙ2/g, 'S N 2'],
    [/\bS[Nn]1\b|Sₙ1/g, 'S N 1'],
    [/\bE2\b/g, 'E 2'],
    [/\bE1\b/g, 'E 1'],
    [/sp³|sp3/g, 's p 3'],
    [/sp²|sp2/g, 's p 2'],
    [/2e⁻/g, '两颗电子'],
    [/1e⁻/g, '一颗电子'],
    [/e⁻/g, '电子'],

    // Greek letters & reaction arrows
    [/π/g, '派'],
    [/σ/g, '西格玛'],
    [/α/g, '阿尔法'],
    [/β/g, '贝塔'],
    [/⇌|⇄/g, '可逆生成'],
    [/→|➔|➜/g, '生成'],

    // Stray superscript charge/radical marks
    [/⁺/g, '正'],
    [/⁻/g, '负'],
    [/•/g, '自由基'],
  ];

  for (const [pattern, replacement] of rules) {
    text = text.replace(pattern, replacement);
  }

  return text.replace(/\s+/g, ' ').trim();
}

function getBondEndpoints(bond) {
  return {
    from: bond?.from ?? bond?.a ?? bond?.source,
    to: bond?.to ?? bond?.b ?? bond?.target,
  };
}

function validateArrowEndpoint(ep, atomIds, bonds, ctxLabel, errors) {
  if (!ep) {
    errors.push(`${ctxLabel}: missing endpoint`);
    return;
  }
  if (typeof ep === 'string') {
    if (!atomIds.has(ep)) {
      errors.push(`${ctxLabel}: references unknown atomId "${ep}"`);
    }
    return;
  }
  if (typeof ep !== 'object') {
    errors.push(`${ctxLabel}: endpoint must be string or object`);
    return;
  }
  if (ep.atomId !== undefined) {
    if (!atomIds.has(ep.atomId)) {
      errors.push(`${ctxLabel}: references unknown atomId "${ep.atomId}"`);
    }
    return;
  }
  if (ep.bondId !== undefined) {
    const matched = bonds.some((b) => {
      const { from, to } = getBondEndpoints(b);
      return (
        b.id === ep.bondId ||
        `${from}-${to}` === ep.bondId ||
        `${to}-${from}` === ep.bondId
      );
    });
    if (!matched) {
      errors.push(`${ctxLabel}: references unknown bondId "${ep.bondId}"`);
    }
    return;
  }
  if (typeof ep.x === 'number' && Number.isFinite(ep.x) && typeof ep.y === 'number' && Number.isFinite(ep.y)) {
    return;
  }
  errors.push(`${ctxLabel}: endpoint must specify atomId, bondId, or numeric x/y`);
}

function validateAllModules(modules) {
  const errors = [];
  if (!Array.isArray(modules) || modules.length === 0) {
    errors.push('ALL_MODULES must be a non-empty array');
    return errors;
  }

  const seenModuleIds = new Set();
  const seenStepIds = new Set();
  const seenAudioIds = new Set();

  modules.forEach((mod, modIdx) => {
    const modCtx = `module[${modIdx}](${mod?.id ?? 'unknown'})`;
    if (!mod || typeof mod !== 'object') {
      errors.push(`${modCtx}: invalid module object`);
      return;
    }
    if (!mod.id || typeof mod.id !== 'string') {
      errors.push(`${modCtx}: missing string id`);
    } else if (seenModuleIds.has(mod.id)) {
      errors.push(`${modCtx}: duplicate module id "${mod.id}"`);
    } else {
      seenModuleIds.add(mod.id);
    }

    if (!mod.title || typeof mod.title !== 'string') {
      errors.push(`${modCtx}: missing title`);
    }

    if (!Array.isArray(mod.steps) || mod.steps.length === 0) {
      errors.push(`${modCtx}: steps must be a non-empty array`);
    } else {
      // Validate scene3d.stepProgressMap
      const progressMap = mod.scene3d?.stepProgressMap;
      if (!Array.isArray(progressMap)) {
        errors.push(`${modCtx}: missing scene3d.stepProgressMap array`);
      } else if (progressMap.length !== mod.steps.length) {
        errors.push(
          `${modCtx}: scene3d.stepProgressMap length (${progressMap.length}) !== steps.length (${mod.steps.length})`
        );
      } else {
        progressMap.forEach((val, i) => {
          if (typeof val !== 'number' || !Number.isFinite(val) || val < 0 || val > 1) {
            errors.push(`${modCtx}: scene3d.stepProgressMap[${i}] = ${val} out of [0, 1]`);
          }
        });
      }

      mod.steps.forEach((step, stepIdx) => {
        const stepCtx = `${modCtx}.steps[${stepIdx}](${step?.id ?? 'no-id'})`;
        if (!step || typeof step !== 'object') {
          errors.push(`${stepCtx}: invalid step object`);
          return;
        }
        if (!step.id || typeof step.id !== 'string') {
          errors.push(`${stepCtx}: missing string step.id`);
        } else if (seenStepIds.has(step.id)) {
          errors.push(`${stepCtx}: duplicate step.id "${step.id}"`);
        } else {
          seenStepIds.add(step.id);
        }

        // Validate atoms
        const atoms = Array.isArray(step.atoms) ? step.atoms : [];
        const atomIds = new Set();
        atoms.forEach((atom, aIdx) => {
          if (!atom || !atom.id || typeof atom.id !== 'string') {
            errors.push(`${stepCtx}.atoms[${aIdx}]: missing atom.id`);
            return;
          }
          if (atomIds.has(atom.id)) {
            errors.push(`${stepCtx}.atoms[${aIdx}]: duplicate atom.id "${atom.id}"`);
          }
          atomIds.add(atom.id);
          if (typeof atom.x !== 'number' || !Number.isFinite(atom.x) || typeof atom.y !== 'number' || !Number.isFinite(atom.y)) {
            errors.push(`${stepCtx}.atoms[${aIdx}](${atom.id}): invalid x/y coordinates`);
          }
        });

        // Validate bonds reference existing atoms
        const bonds = Array.isArray(step.bonds) ? step.bonds : [];
        bonds.forEach((bond, bIdx) => {
          const { from, to } = getBondEndpoints(bond);
          if (!from || !atomIds.has(from)) {
            errors.push(`${stepCtx}.bonds[${bIdx}](${bond?.id ?? '?'}): unknown 'from' atom "${from}"`);
          }
          if (!to || !atomIds.has(to)) {
            errors.push(`${stepCtx}.bonds[${bIdx}](${bond?.id ?? '?'}): unknown 'to' atom "${to}"`);
          }
        });

        // Validate arrows reference existing atoms / bonds / coordinates
        const arrows = Array.isArray(step.arrows) ? step.arrows : [];
        arrows.forEach((arrow, arIdx) => {
          const arCtx = `${stepCtx}.arrows[${arIdx}](${arrow?.id ?? '?'})`;
          validateArrowEndpoint(arrow?.from, atomIds, bonds, `${arCtx}.from`, errors);
          validateArrowEndpoint(arrow?.to, atomIds, bonds, `${arCtx}.to`, errors);
        });

        // Validate checkpoint references if present
        if (step.checkpoint) {
          const cp = step.checkpoint;
          if (!cp.id || !cp.prompt) {
            errors.push(`${stepCtx}.checkpoint: missing id or prompt`);
          }
          if (cp.type === 'click-atom') {
            if (!Array.isArray(cp.targetAtomIds) || cp.targetAtomIds.length === 0) {
              errors.push(`${stepCtx}.checkpoint: click-atom requires non-empty targetAtomIds`);
            } else {
              for (const tid of cp.targetAtomIds) {
                if (!atomIds.has(tid)) {
                  errors.push(`${stepCtx}.checkpoint: targetAtomId "${tid}" not found in step.atoms`);
                }
              }
            }
          } else if (cp.type === 'choice') {
            if (!Array.isArray(cp.choices) || cp.choices.length < 2) {
              errors.push(`${stepCtx}.checkpoint: choice requires >= 2 choices`);
            } else if (!cp.choices.some((c) => c.id === cp.correctChoiceId)) {
              errors.push(`${stepCtx}.checkpoint: correctChoiceId "${cp.correctChoiceId}" not in choices`);
            }
          }
        }

        // Validate 3-tier narration
        if (!step.narration || typeof step.narration !== 'object') {
          errors.push(`${stepCtx}: missing narration object`);
        } else {
          for (const level of LEVELS) {
            const text = step.narration[level];
            if (typeof text !== 'string' || text.trim().length < 5) {
              errors.push(`${stepCtx}.narration.${level}: must be a non-empty string`);
            }
            const audioId = `${step.id}-${level}`;
            if (seenAudioIds.has(audioId)) {
              errors.push(`${stepCtx}: duplicate audioId "${audioId}"`);
            } else {
              seenAudioIds.add(audioId);
            }
          }
        }
      });
    }

    // Validate quiz array
    if (!Array.isArray(mod.quiz) || mod.quiz.length === 0) {
      errors.push(`${modCtx}: quiz must be a non-empty array`);
    } else {
      mod.quiz.forEach((q, qIdx) => {
        const qCtx = `${modCtx}.quiz[${qIdx}](${q?.id ?? '?'})`;
        if (!q || typeof q.question !== 'string' || !q.question.trim()) {
          errors.push(`${qCtx}: missing question text`);
        }
        if (!Array.isArray(q?.options) || q.options.length < 2) {
          errors.push(`${qCtx}: options must have at least 2 entries`);
        } else if (
          typeof q.correctIndex !== 'number' ||
          !Number.isInteger(q.correctIndex) ||
          q.correctIndex < 0 ||
          q.correctIndex >= q.options.length
        ) {
          errors.push(`${qCtx}: invalid correctIndex ${q?.correctIndex}`);
        }
        if (typeof q?.explanation !== 'string' || !q.explanation.trim()) {
          errors.push(`${qCtx}: missing explanation`);
        }
      });
    }
  });

  return errors;
}

function main() {
  const errors = validateAllModules(ALL_MODULES);
  if (errors.length > 0) {
    console.error(`[export_narration] Schema validation FAILED with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  const clips = [];
  for (const mod of ALL_MODULES) {
    for (const step of mod.steps) {
      for (const level of LEVELS) {
        const displayText = step.narration[level].trim();
        const ttsText = normalizeForChineseTTS(displayText);
        clips.push({
          audioId: `${step.id}-${level}`,
          moduleId: mod.id,
          stepId: step.id,
          level,
          displayText,
          ttsText,
        });
      }
    }
  }

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  const payload = {
    generatedFrom: 'js/data/index.js',
    totalClips: clips.length,
    clips,
  };
  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');

  console.log(
    `[export_narration] Schema OK! Validated ${ALL_MODULES.length} modules, exported ${clips.length} clips -> ${path.relative(ROOT_DIR, OUTPUT_PATH)}`
  );
}

main();
