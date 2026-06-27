import { CHOICE_TYPES, FieldConfig } from '@/types/field';

/**
 * Stable form key for a field. We key by `id` (not by label) so renaming a
 * field — e.g. "Full Name" -> "Name" — does not lose the entered value.
 */
export function fieldKey(field: FieldConfig): string {
  return `field_${field.id}`;
}

export interface Option {
  label: string;
  value: string;
}

/** Normalised options for LIST / RADIO fields. */
export function getOptions(field: FieldConfig): Option[] {
  return (field.listOfValues1 ?? []).map((opt) => ({
    label: opt,
    value: opt,
  }));
}

/**
 * Resolve a field's default value into the shape react-hook-form expects.
 *
 * For choice fields the source JSON encodes the default as a 1-based index
 * ("1" => first option). We also accept the option's literal value.
 */
export function resolveDefaultValue(field: FieldConfig): unknown {
  const { fieldType, defaultValue } = field;

  if (fieldType === 'CHECKBOX') {
    return defaultValue === 'true' || defaultValue === '1';
  }

  if (CHOICE_TYPES.includes(fieldType)) {
    const options = getOptions(field);
    if (!defaultValue) return '';
    // literal match first
    const literal = options.find((o) => o.value === defaultValue);
    if (literal) return literal.value;
    // otherwise treat as a 1-based index
    const idx = Number(defaultValue);
    if (Number.isInteger(idx) && idx >= 1 && idx <= options.length) {
      return options[idx - 1].value;
    }
    return '';
  }

  if (fieldType === 'NUMBER') {
    return defaultValue === undefined || defaultValue === ''
      ? ''
      : Number(defaultValue);
  }

  return defaultValue ?? '';
}

/** Build the full default-values map for a schema's fields. */
export function buildDefaultValues(
  fields: FieldConfig[],
): Record<string, unknown> {
  return fields.reduce<Record<string, unknown>>((acc, field) => {
    acc[fieldKey(field)] = resolveDefaultValue(field);
    return acc;
  }, {});
}

/** True when a field should be validated as an email address. */
export function isEmailField(field: FieldConfig): boolean {
  return field.fieldType === 'EMAIL' || /e-?mail/i.test(field.name);
}
