'use client';

import { Control, Controller } from 'react-hook-form';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormHelperText from '@mui/material/FormHelperText';
import { FieldConfig } from '@/types/field';
import { fieldKey, getOptions } from '@/lib/fieldUtils';

interface Props {
  field: FieldConfig;
  control: Control<Record<string, unknown>>;
}

/** LIST -> MUI dropdown Select. */
export default function ControlledSelect({ field, control }: Props) {
  const name = fieldKey(field);
  const options = getOptions(field);
  const labelId = `${name}-label`;

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: rhf, fieldState }) => (
        <FormControl fullWidth required={field.required} error={Boolean(fieldState.error)}>
          <InputLabel id={labelId}>{field.name}</InputLabel>
          <Select
            {...rhf}
            labelId={labelId}
            label={field.name}
            value={(rhf.value as string | undefined) ?? ''}
          >
            {options.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </Select>
          <FormHelperText>
            {fieldState.error?.message ?? field.helperText ?? ' '}
          </FormHelperText>
        </FormControl>
      )}
    />
  );
}
