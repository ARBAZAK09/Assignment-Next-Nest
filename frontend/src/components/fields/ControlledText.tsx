'use client';

import { Control, Controller } from 'react-hook-form';
import TextField from '@mui/material/TextField';
import { FieldConfig } from '@/types/field';
import { fieldKey } from '@/lib/fieldUtils';

interface Props {
  field: FieldConfig;
  control: Control<Record<string, unknown>>;
}

/**
 * Renders TEXT, EMAIL, NUMBER and TEXTAREA. The differences between them are
 * purely presentational props derived from `fieldType`, which keeps a single
 * component responsible for all "free input" variants.
 */
export default function ControlledText({ field, control }: Props) {
  const name = fieldKey(field);

  const isMultiline = field.fieldType === 'TEXTAREA';
  const inputType =
    field.fieldType === 'NUMBER'
      ? 'number'
      : field.fieldType === 'EMAIL'
        ? 'email'
        : 'text';

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: rhf, fieldState }) => (
        <TextField
          {...rhf}
          value={(rhf.value as string | number | undefined) ?? ''}
          label={field.name}
          type={inputType}
          required={field.required}
          fullWidth
          multiline={isMultiline}
          minRows={isMultiline ? 3 : undefined}
          placeholder={field.placeholder}
          error={Boolean(fieldState.error)}
          helperText={fieldState.error?.message ?? field.helperText ?? ' '}
          inputProps={{
            maxLength:
              field.fieldType === 'NUMBER' ? undefined : field.maxLength,
            min: field.min,
            max: field.max,
          }}
        />
      )}
    />
  );
}
