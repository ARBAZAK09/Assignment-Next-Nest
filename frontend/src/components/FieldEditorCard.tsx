'use client';

import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import {
  CHOICE_TYPES,
  FIELD_TYPES,
  FieldConfig,
  FieldType,
} from '@/types/field';

interface Props {
  field: FieldConfig;
  index: number;
  total: number;
  onChange: (patch: Partial<FieldConfig>) => void;
  onRemove: () => void;
  onMove: (direction: -1 | 1) => void;
}

/**
 * The editor for a single field. Every control here mutates the JSON schema,
 * which is what makes the live form change "at the design level".
 */
export default function FieldEditorCard({
  field,
  index,
  total,
  onChange,
  onRemove,
  onMove,
}: Props) {
  const isChoice = CHOICE_TYPES.includes(field.fieldType);
  const isText = ['TEXT', 'TEXTAREA', 'EMAIL'].includes(field.fieldType);
  const isNumber = field.fieldType === 'NUMBER';

  return (
    <Card variant="outlined">
      <CardContent>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ mb: 1 }}
        >
          <Stack direction="row" spacing={1} alignItems="center">
            <Chip label={`#${field.id}`} size="small" />
            <Typography variant="subtitle1" fontWeight={600}>
              {field.name || 'Untitled field'}
            </Typography>
          </Stack>
          <Stack direction="row">
            <Tooltip title="Move up">
              <span>
                <IconButton
                  size="small"
                  disabled={index === 0}
                  onClick={() => onMove(-1)}
                >
                  <ArrowUpwardIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
            <Tooltip title="Move down">
              <span>
                <IconButton
                  size="small"
                  disabled={index === total - 1}
                  onClick={() => onMove(1)}
                >
                  <ArrowDownwardIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
            <Tooltip title="Delete field">
              <IconButton size="small" color="error" onClick={onRemove}>
                <DeleteOutlineIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        </Stack>

        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Label"
              value={field.name}
              onChange={(e) => onChange({ name: e.target.value })}
              fullWidth
              size="small"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              select
              label="Field Type"
              value={field.fieldType}
              onChange={(e) =>
                onChange({ fieldType: e.target.value as FieldType })
              }
              fullWidth
              size="small"
              helperText="Switching LIST ↔ RADIO swaps the rendered control"
            >
              {FIELD_TYPES.map((type) => (
                <MenuItem key={type} value={type}>
                  {type}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              label="Default Value"
              value={field.defaultValue ?? ''}
              onChange={(e) => onChange({ defaultValue: e.target.value })}
              fullWidth
              size="small"
              helperText={
                isChoice
                  ? 'Option value, or 1-based index (e.g. "1")'
                  : isNumber
                    ? 'Numeric default'
                    : ' '
              }
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControlLabel
              control={
                <Switch
                  checked={field.required}
                  onChange={(e) => onChange({ required: e.target.checked })}
                />
              }
              label="Required"
            />
          </Grid>

          {isText && (
            <>
              <Grid item xs={6} sm={3}>
                <TextField
                  label="Min Length"
                  type="number"
                  value={field.minLength ?? ''}
                  onChange={(e) =>
                    onChange({
                      minLength:
                        e.target.value === ''
                          ? undefined
                          : Number(e.target.value),
                    })
                  }
                  fullWidth
                  size="small"
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <TextField
                  label="Max Length"
                  type="number"
                  value={field.maxLength ?? ''}
                  onChange={(e) =>
                    onChange({
                      maxLength:
                        e.target.value === ''
                          ? undefined
                          : Number(e.target.value),
                    })
                  }
                  fullWidth
                  size="small"
                />
              </Grid>
            </>
          )}

          {isNumber && (
            <>
              <Grid item xs={6} sm={3}>
                <TextField
                  label="Min"
                  type="number"
                  value={field.min ?? ''}
                  onChange={(e) =>
                    onChange({
                      min:
                        e.target.value === ''
                          ? undefined
                          : Number(e.target.value),
                    })
                  }
                  fullWidth
                  size="small"
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <TextField
                  label="Max"
                  type="number"
                  value={field.max ?? ''}
                  onChange={(e) =>
                    onChange({
                      max:
                        e.target.value === ''
                          ? undefined
                          : Number(e.target.value),
                    })
                  }
                  fullWidth
                  size="small"
                />
              </Grid>
            </>
          )}

          {isChoice && (
            <Grid item xs={12}>
              <TextField
                label="Options (one per line)"
                value={(field.listOfValues1 ?? []).join('\n')}
                onChange={(e) =>
                  onChange({
                    listOfValues1: e.target.value
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                fullWidth
                multiline
                minRows={3}
                size="small"
                helperText="Used by both LIST and RADIO"
              />
            </Grid>
          )}
        </Grid>
      </CardContent>
    </Card>
  );
}
