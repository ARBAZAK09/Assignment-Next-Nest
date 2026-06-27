'use client';

import { Control } from 'react-hook-form';
import { FieldConfig, FieldType } from '@/types/field';
import ControlledText from './ControlledText';
import ControlledSelect from './ControlledSelect';
import ControlledRadio from './ControlledRadio';
import ControlledCheckbox from './ControlledCheckbox';

export interface FieldComponentProps {
  field: FieldConfig;
  control: Control<Record<string, unknown>>;
}

type FieldComponent = (props: FieldComponentProps) => JSX.Element;

/**
 * The field registry — the heart of the "dynamic component" requirement.
 *
 * Mapping `fieldType` to a renderer means adding a brand new input type is a
 * one-line change here (plus its component), and switching a field from LIST to
 * RADIO in the Designer instantly swaps the rendered component with no other
 * code changes.
 */
export const FIELD_REGISTRY: Record<FieldType, FieldComponent> = {
  TEXT: ControlledText,
  TEXTAREA: ControlledText,
  NUMBER: ControlledText,
  EMAIL: ControlledText,
  LIST: ControlledSelect,
  RADIO: ControlledRadio,
  CHECKBOX: ControlledCheckbox,
};

export function getFieldComponent(type: FieldType): FieldComponent {
  return FIELD_REGISTRY[type] ?? ControlledText;
}
