'use client';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import AddIcon from '@mui/icons-material/Add';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { useFormBuilder } from '@/context/FormBuilderContext';
import FieldEditorCard from './FieldEditorCard';

/**
 * The Designer tab: a live editor over the JSON schema. Every change here is
 * persisted to localStorage and instantly reflected in the Form tab.
 */
export default function SchemaDesigner() {
  const { schema, updateField, addField, removeField, moveField, resetSchema } =
    useFormBuilder();

  return (
    <Stack spacing={2}>
      <Box>
        <Typography variant="h6">Form Designer</Typography>
        <Typography variant="body2" color="text.secondary">
          Edit the field definitions below. Change a field&apos;s type (e.g. LIST
          → RADIO), rename labels, toggle required, or edit options — the form
          re-renders from this JSON.
        </Typography>
      </Box>

      <Stack direction="row" spacing={1.5}>
        <Button variant="contained" startIcon={<AddIcon />} onClick={addField}>
          Add Field
        </Button>
        <Button
          variant="outlined"
          color="secondary"
          startIcon={<RestartAltIcon />}
          onClick={resetSchema}
        >
          Reset to Default JSON
        </Button>
      </Stack>

      <Stack spacing={2}>
        {schema.fields.map((field, index) => (
          <FieldEditorCard
            key={field.id}
            field={field}
            index={index}
            total={schema.fields.length}
            onChange={(patch) => updateField(field.id, patch)}
            onRemove={() => removeField(field.id)}
            onMove={(direction) => moveField(field.id, direction)}
          />
        ))}
      </Stack>
    </Stack>
  );
}
