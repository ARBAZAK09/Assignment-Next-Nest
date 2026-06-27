import { z } from 'zod';
import { CHOICE_TYPES, FieldConfig } from '@/types/field';
import { fieldKey, isEmailField } from './fieldUtils';

/**
 * Build a Zod schema dynamically from the field definitions.
 *
 * Each field's rules (required, min/max length, email, numeric bounds) come
 * straight from its JSON config — so validation stays in lock-step with whatever
 * the Designer produces, with no hand-written per-form schema.
 */
export function buildValidationSchema(fields: FieldConfig[]) {
  const shape: Record<string, z.ZodTypeAny> = {};

  for (const field of fields) {
    shape[fieldKey(field)] = buildFieldSchema(field);
  }

  return z.object(shape);
}

function buildFieldSchema(field: FieldConfig): z.ZodTypeAny {
  const label = field.name || 'This field';

  if (field.fieldType === 'CHECKBOX') {
    return field.required
      ? z.boolean().refine((v) => v === true, {
          message: `${label} is required`,
        })
      : z.boolean();
  }

  if (field.fieldType === 'NUMBER') {
    let num = z.number({ invalid_type_error: `${label} must be a number` });
    if (typeof field.min === 'number') {
      num = num.min(field.min, `${label} must be at least ${field.min}`);
    }
    if (typeof field.max === 'number') {
      num = num.max(field.max, `${label} must be at most ${field.max}`);
    }
    return z.preprocess(
      (v) => (v === '' || v === null ? undefined : Number(v)),
      field.required ? num : num.optional(),
    );
  }

  if (CHOICE_TYPES.includes(field.fieldType)) {
    const base = z.string();
    return field.required
      ? base.min(1, `${label} is required`)
      : base.optional();
  }

  // TEXT / TEXTAREA / EMAIL
  let schema = z.string();

  if (isEmailField(field)) {
    schema = schema.email(`${label} must be a valid email address`);
  }
  if (typeof field.minLength === 'number' && field.minLength > 0) {
    schema = schema.min(
      field.minLength,
      `${label} must be at least ${field.minLength} character(s)`,
    );
  }
  if (typeof field.maxLength === 'number') {
    schema = schema.max(
      field.maxLength,
      `${label} must be at most ${field.maxLength} character(s)`,
    );
  }

  if (field.required) {
    // Ensure empty strings are rejected even if minLength is 0/undefined.
    schema = schema.min(1, `${label} is required`);
    return schema;
  }

  return schema.optional().or(z.literal(''));
}
