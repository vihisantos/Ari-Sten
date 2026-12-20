/**
 * Pure state transitions for the interactive demo assessment.
 * No React, React Native, database or catalog import lives here: behavior can be
 * exercised directly by the test runner. Wording is never rewritten in this
 * module; fields are produced from the original catalogs by DemoAssessment.
 */
import type { DemoAnswerValue, DemoAnswers } from './data';

export type DemoKeyboard = 'default' | 'numeric';

/** Outline glyphs used by the demo-only presentation cards. */
export type DemoIconName =
  | 'analytics-outline'
  | 'body-outline'
  | 'briefcase-outline'
  | 'business-outline'
  | 'calendar-outline'
  | 'card-outline'
  | 'cash-outline'
  | 'checkmark-circle-outline'
  | 'checkmark-outline'
  | 'chevron-forward-outline'
  | 'close-outline'
  | 'cube-outline'
  | 'female-outline'
  | 'fitness-outline'
  | 'flag-outline'
  | 'flame-outline'
  | 'happy-outline'
  | 'heart-outline'
  | 'help-circle-outline'
  | 'home-outline'
  | 'images-outline'
  | 'male-outline'
  | 'medkit-outline'
  | 'people-outline'
  | 'person-outline'
  | 'water-outline'
  | 'pulse-outline'
  | 'leaf-outline'
  | 'sad-outline'
  | 'close-circle-outline'
  | 'ribbon-outline'
  | 'school-outline'
  | 'star-outline'
  | 'walk-outline'
  | 'wine-outline';

export interface DemoRevealField {
  /** Option that unlocks the extra field (radio value or checked value). */
  option: string;
  field: DemoField;
}

export type DemoField =
  | {
      kind: 'text';
      id: string;
      label: string;
      placeholder: string;
      keyboard: DemoKeyboard;
      helper: string;
      /** Underline-style input used by the patient registration cards. */
      variant?: 'line';
      /** Suggestions appear as tappable chips and fill the text input. */
      suggestions?: readonly string[];
      /** Derived value, currently the age calculated from the birth date. */
      computed?: 'age';
      editable?: boolean;
      icon?: DemoIconName;
    }
  | {
      kind: 'radio' | 'check';
      id: string;
      label: string;
      options: readonly string[];
      helper: string;
      icons?: readonly DemoIconName[];
      reveals?: readonly DemoRevealField[];
    }
  | { kind: 'reference'; id: string; reference: string }
  | {
      kind: 'interactive';
      id: string;
      interactive: 'visuospatial-trail' | 'visuospatial-cube';
    };

export type DemoTextField = Extract<DemoField, { kind: 'text' }>;
export type DemoChoiceField = Extract<DemoField, { kind: 'radio' | 'check' }>;

export interface DemoSection {
  id: string;
  title: string;
  caption?: string;
  fields: DemoField[];
  development?: boolean;
}

export interface DemoPage {
  id: string;
  fields: DemoField[];
}

export interface DemoSectionLayout {
  id: string;
  title: string;
  caption?: string;
  development?: boolean;
  pages: DemoPage[];
  totalFields: number;
}

export interface DemoCursor {
  moduleIndex: number;
  sectionIndex: number;
  pageIndex: number;
}

/** Immutably store one fictional answer. Other answers are never touched. */
export function applyAnswer(answers: DemoAnswers, id: string, value: DemoAnswerValue): DemoAnswers {
  return { ...answers, [id]: value };
}

export function applyTextAnswer(answers: DemoAnswers, id: string, text: string): DemoAnswers {
  return applyAnswer(answers, id, text);
}

/** Radio replaces the value; checkbox toggles without mutating previous state. */
export function toggleChoiceAnswer(
  answers: DemoAnswers,
  field: DemoChoiceField,
  option: string,
): DemoAnswers {
  if (field.kind === 'radio') return applyAnswer(answers, field.id, option);
  const current = answers[field.id];
  const selected = Array.isArray(current) ? current : [];
  // "Nenhum" is mutually exclusive with every known diagnosis. Selecting any
  // diagnosis removes "Nenhum" while preserving the other multi-select values.
  const noneOption = field.id === 'socio-q18' ? 'Nenhum' : null;
  const next = selected.includes(option)
    ? selected.filter(item => item !== option)
    : option === noneOption && noneOption
      ? [option]
      : [...selected.filter(item => !noneOption || item !== noneOption), option];
  return applyAnswer(answers, field.id, next);
}

/** Extra fields unlocked by the current radio/checkbox selection. */
export function revealedFields(field: DemoField, answers: DemoAnswers): DemoField[] {
  if (field.kind !== 'radio' && field.kind !== 'check') return [];
  const value = answers[field.id];
  const selected = Array.isArray(value) ? value : typeof value === 'string' ? [value] : [];
  return (field.reveals ?? [])
    .filter(reveal => selected.includes(reveal.option))
    .map(reveal => reveal.field);
}

/** Percentage of questions answered in the visible path, including active follow-ups. */
export function answeredProgressForSections(
  sections: readonly DemoSection[],
  answers: DemoAnswers,
  drawings: Record<string, readonly unknown[]> = {},
): number {
  let total = 0;
  let answered = 0;
  const visit = (field: DemoField) => {
    if (field.kind === 'reference') return;
    total += 1;
    const value = answers[field.id];
    const hasAnswer = field.kind === 'interactive'
      ? (drawings[field.id]?.length ?? 0) > 0
      : typeof value === 'string'
        ? value.trim().length > 0
        : Array.isArray(value) && value.length > 0;
    if (hasAnswer) answered += 1;
    if (field.kind === 'radio' || field.kind === 'check') {
      revealedFields(field, answers).forEach(visit);
    }
  };
  sections.forEach(section => section.fields.forEach(visit));
  return total === 0 ? 0 : Math.round((answered / total) * 100);
}

/**
 * Relative rendering cost. Long checklists and original references are kept
 * alone so a frame never requires excessive scrolling. Infinity means "own page".
 */
export function fieldWeight(field: DemoField): number {
  if (field.kind === 'reference' || field.kind === 'interactive') return Number.POSITIVE_INFINITY;
  if (field.kind === 'check') {
    if (field.options.length > 6) return Number.POSITIVE_INFINITY;
    return field.options.length > 4 ? 2 : 1;
  }
  if (field.kind === 'radio') {
    if (field.options.length > 6) return Number.POSITIVE_INFINITY;
    return field.options.length > 4 ? 2 : 1;
  }
  return 1;
}

/** Split fields into consecutive frames, preserving the original order. */
export function paginateFields(fields: readonly DemoField[], budget = 3): DemoPage[] {
  if (fields.length === 0) return [{ id: 'quadro-vazio', fields: [] }];
  const pages: DemoPage[] = [];
  let current: DemoField[] = [];
  let weight = 0;
  const flush = () => {
    if (current.length > 0) pages.push({ id: current[0].id, fields: current });
    current = [];
    weight = 0;
  };
  for (const field of fields) {
    const cost = fieldWeight(field);
    if (current.length > 0 && (cost === Number.POSITIVE_INFINITY || weight + cost > budget)) flush();
    current.push(field);
    if (cost === Number.POSITIVE_INFINITY) flush();
    else weight += cost;
  }
  flush();
  return pages;
}

export function buildLayout(sections: readonly DemoSection[], budget: number): DemoSectionLayout[] {
  return sections.map(section => ({
    id: section.id,
    title: section.title,
    caption: section.caption,
    development: section.development,
    pages: paginateFields(section.fields, budget),
    totalFields: section.fields.length,
  }));
}

export function nextCursor(
  cursor: DemoCursor,
  layouts: readonly DemoSectionLayout[],
  moduleCount: number,
): DemoCursor {
  const layout = layouts[cursor.sectionIndex];
  if (layout && cursor.pageIndex < layout.pages.length - 1) {
    return { ...cursor, pageIndex: cursor.pageIndex + 1 };
  }
  if (cursor.sectionIndex < layouts.length - 1) {
    return { ...cursor, sectionIndex: cursor.sectionIndex + 1, pageIndex: 0 };
  }
  if (cursor.moduleIndex < moduleCount - 1) {
    return { moduleIndex: cursor.moduleIndex + 1, sectionIndex: 0, pageIndex: 0 };
  }
  return cursor;
}

export function previousCursor(
  cursor: DemoCursor,
  layouts: readonly DemoSectionLayout[],
): DemoCursor {
  if (cursor.pageIndex > 0) return { ...cursor, pageIndex: cursor.pageIndex - 1 };
  if (cursor.sectionIndex > 0) {
    const previous = layouts[cursor.sectionIndex - 1];
    return { ...cursor, sectionIndex: cursor.sectionIndex - 1, pageIndex: previous.pages.length - 1 };
  }
  if (cursor.moduleIndex > 0) {
    return { moduleIndex: cursor.moduleIndex - 1, sectionIndex: 0, pageIndex: 0 };
  }
  return cursor;
}

export function cursorForSection(cursor: DemoCursor, sectionIndex: number): DemoCursor {
  return { ...cursor, sectionIndex, pageIndex: 0 };
}

export function cursorForModuleSection(moduleIndex: number, sectionIndex: number): DemoCursor {
  return { moduleIndex, sectionIndex, pageIndex: 0 };
}

export function isFirstCursor(cursor: DemoCursor): boolean {
  return cursor.moduleIndex === 0 && cursor.sectionIndex === 0 && cursor.pageIndex === 0;
}

export function isLastCursor(
  cursor: DemoCursor,
  layouts: readonly DemoSectionLayout[],
  moduleCount: number,
): boolean {
  const lastSection = layouts[layouts.length - 1];
  return cursor.moduleIndex === moduleCount - 1
    && cursor.sectionIndex === layouts.length - 1
    && cursor.pageIndex === lastSection.pages.length - 1;
}

export function progressFor(
  cursor: DemoCursor,
  layouts: readonly DemoSectionLayout[],
  moduleCount: number,
): number {
  const framesPerModule = layouts.reduce((total, layout) => total + layout.pages.length, 0);
  const totalFrames = framesPerModule * moduleCount;
  if (totalFrames <= 1) return 100;
  const framesBeforeSection = layouts
    .slice(0, cursor.sectionIndex)
    .reduce((total, layout) => total + layout.pages.length, 0);
  const frameIndex = cursor.moduleIndex * framesPerModule + framesBeforeSection + cursor.pageIndex;
  return (frameIndex / (totalFrames - 1)) * 100;
}
