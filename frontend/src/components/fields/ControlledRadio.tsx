'use client';

import { Control, Controller } from 'react-hook-form';
import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';
import FormHelperText from '@mui/material/FormHelperText';
import { FieldConfig } from '@/types/field';
import { fieldKey, getOptions } from '@/lib/fieldUtils';

interface Props {
  field: FieldConfig;
  control: Control<Record<string, unknown>>;
}

/** RADIO -> MUI RadioGroup. Same data contract as the Select above. */
export default function ControlledRadio({ field, control }: Props) {
  const name = fieldKey(field);
  const options = getOptions(field);

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: rhf, fieldState }) => (
        <FormControl
          component="fieldset"
          required={field.required}
          error={Boolean(fieldState.error)}
        >
          <FormLabel component="legend">{field.name}</FormLabel>
          <RadioGroup
            row
            {...rhf}
            value={(rhf.value as string | undefined) ?? ''}
          >
            {options.map((opt) => (
              <FormControlLabel
                key={opt.value}
                value={opt.value}
                control={<Radio />}
                label={opt.label}
              />
            ))}
          </RadioGroup>
          <FormHelperText>
            {fieldState.error?.message ?? field.helperText ?? ' '}
          </FormHelperText>
        </FormControl>
      )}
    />
  );
}
