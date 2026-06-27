'use client';

import { Control, Controller } from 'react-hook-form';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import FormHelperText from '@mui/material/FormHelperText';
import { FieldConfig } from '@/types/field';
import { fieldKey } from '@/lib/fieldUtils';

interface Props {
  field: FieldConfig;
  control: Control<Record<string, unknown>>;
}

/** CHECKBOX -> single boolean toggle. */
export default function ControlledCheckbox({ field, control }: Props) {
  const name = fieldKey(field);

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: rhf, fieldState }) => (
        <FormControl error={Boolean(fieldState.error)}>
          <FormControlLabel
            control={
              <Checkbox
                checked={Boolean(rhf.value)}
                onChange={(e) => rhf.onChange(e.target.checked)}
                onBlur={rhf.onBlur}
                inputRef={rhf.ref}
              />
            }
            label={`${field.name}${field.required ? ' *' : ''}`}
          />
          <FormHelperText>
            {fieldState.error?.message ?? field.helperText ?? ' '}
          </FormHelperText>
        </FormControl>
      )}
    />
  );
}
