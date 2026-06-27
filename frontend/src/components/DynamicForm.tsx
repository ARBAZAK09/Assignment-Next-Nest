'use client';

import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import Collapse from '@mui/material/Collapse';
import Typography from '@mui/material/Typography';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { FormSchema } from '@/types/field';
import { buildDefaultValues } from '@/lib/fieldUtils';
import { buildValidationSchema } from '@/lib/validation';
import { getFieldComponent } from './fields/registry';

interface Props {
  schema: FormSchema;
  onSubmitValues: (values: Record<string, unknown>) => void;
}

/**
 * Renders a complete form from a FormSchema:
 *  - default values + Zod validation are derived from the field config
 *  - each field is rendered via the field registry (so type changes are live)
 *  - the form is re-keyed whenever the schema shape changes so RHF picks up the
 *    new defaults / fields cleanly.
 */
export default function DynamicForm({ schema, onSubmitValues }: Props) {
  const [submitted, setSubmitted] = useState(false);

  const resolver = useMemo(
    () => zodResolver(buildValidationSchema(schema.fields)),
    [schema.fields],
  );
  const defaultValues = useMemo(
    () => buildDefaultValues(schema.fields),
    [schema.fields],
  );

  const { control, handleSubmit, reset } = useForm<Record<string, unknown>>({
    resolver,
    defaultValues,
    mode: 'onTouched',
  });

  // When the schema definition changes (Designer edits), reset to new defaults.
  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  const onSubmit = (values: Record<string, unknown>) => {
    onSubmitValues(values);
    setSubmitted(true);
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack spacing={1.5}>
        {schema.fields.length === 0 && (
          <Typography color="text.secondary">
            No fields yet. Add one in the Designer tab.
          </Typography>
        )}

        {schema.fields.map((field) => {
          const FieldComponent = getFieldComponent(field.fieldType);
          return (
            <FieldComponent key={field.id} field={field} control={control} />
          );
        })}

        <Collapse in={submitted}>
          <Alert severity="success" onClose={() => setSubmitted(false)}>
            Submitted successfully — saved to local storage. See the Submissions
            tab.
          </Alert>
        </Collapse>

        <Stack direction="row" spacing={1.5} sx={{ pt: 1 }}>
          <Button type="submit" variant="contained" size="large">
            Submit
          </Button>
          <Button
            type="button"
            variant="outlined"
            startIcon={<RestartAltIcon />}
            onClick={() => {
              reset(defaultValues);
              setSubmitted(false);
            }}
          >
            Reset
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}
