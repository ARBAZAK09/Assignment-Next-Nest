/**
 * Field model that drives the entire dynamic form.
 *
 * A form is just an array of FieldConfig objects. Every visual component, its
 * validation, label, default value and options are derived from this data — so
 * changing the JSON (e.g. switching `fieldType` from LIST to RADIO) is all it
 * takes to re-render a different component, exactly as the assignment requires.
 */
export type FieldType =
  | 'TEXT'
  | 'TEXTAREA'
  | 'NUMBER'
  | 'EMAIL'
  | 'LIST'
  | 'RADIO'
  | 'CHECKBOX';

export const FIELD_TYPES: FieldType[] = [
  'TEXT',
  'TEXTAREA',
  'NUMBER',
  'EMAIL',
  'LIST',
  'RADIO',
  'CHECKBOX',
];

/** Field types that present a fixed set of choices. */
export const CHOICE_TYPES: FieldType[] = ['LIST', 'RADIO'];

export interface FieldConfig {
  /** Stable identifier (kept from the source JSON). */
  id: number;
  /** The visible label. */
  name: string;
  fieldType: FieldType;
  required: boolean;
  /**
   * Default value. For choice fields this is either the option's value or a
   * 1-based index into `listOfValues1` (the source JSON uses "1", "2", …).
   */
  defaultValue?: string;
  /** Text constraints. */
  minLength?: number;
  maxLength?: number;
  /** Numeric constraints (NUMBER). */
  min?: number;
  max?: number;
  placeholder?: string;
  helperText?: string;
  /** Options for LIST / RADIO. */
  listOfValues1?: string[];
}

/** The whole form definition that gets persisted to localStorage. */
export interface FormSchema {
  title: string;
  description?: string;
  fields: FieldConfig[];
}

/** A persisted form submission. */
export interface Submission {
  id: string;
  submittedAt: string;
  values: Record<string, unknown>;
}
