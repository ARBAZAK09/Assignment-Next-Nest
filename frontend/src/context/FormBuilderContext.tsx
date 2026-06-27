'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { DEFAULT_SCHEMA } from '@/data/defaultSchema';
import { FieldConfig, FormSchema, Submission } from '@/types/field';
import { STORAGE_KEYS, readStorage, writeStorage } from '@/lib/storage';

interface FormBuilderState {
  schema: FormSchema;
  submissions: Submission[];
  hydrated: boolean;
  setSchema: (schema: FormSchema) => void;
  updateField: (id: number, patch: Partial<FieldConfig>) => void;
  addField: () => void;
  removeField: (id: number) => void;
  moveField: (id: number, direction: -1 | 1) => void;
  resetSchema: () => void;
  addSubmission: (values: Record<string, unknown>) => void;
  clearSubmissions: () => void;
}

const FormBuilderContext = createContext<FormBuilderState | null>(null);

export function FormBuilderProvider({ children }: { children: React.ReactNode }) {
  const [schema, setSchemaState] = useState<FormSchema>(DEFAULT_SCHEMA);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage once on mount (avoids SSR hydration mismatch).
  useEffect(() => {
    setSchemaState(readStorage(STORAGE_KEYS.schema, DEFAULT_SCHEMA));
    setSubmissions(readStorage(STORAGE_KEYS.submissions, []));
    setHydrated(true);
  }, []);

  // Persist on change (only after hydration, so we never clobber stored data).
  useEffect(() => {
    if (hydrated) writeStorage(STORAGE_KEYS.schema, schema);
  }, [schema, hydrated]);

  useEffect(() => {
    if (hydrated) writeStorage(STORAGE_KEYS.submissions, submissions);
  }, [submissions, hydrated]);

  const setSchema = useCallback((next: FormSchema) => setSchemaState(next), []);

  const updateField = useCallback((id: number, patch: Partial<FieldConfig>) => {
    setSchemaState((prev) => ({
      ...prev,
      fields: prev.fields.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    }));
  }, []);

  const addField = useCallback(() => {
    setSchemaState((prev) => {
      const nextId = prev.fields.reduce((max, f) => Math.max(max, f.id), 0) + 1;
      const newField: FieldConfig = {
        id: nextId,
        name: `New Field ${nextId}`,
        fieldType: 'TEXT',
        required: false,
        defaultValue: '',
        minLength: 0,
        maxLength: 100,
      };
      return { ...prev, fields: [...prev.fields, newField] };
    });
  }, []);

  const removeField = useCallback((id: number) => {
    setSchemaState((prev) => ({
      ...prev,
      fields: prev.fields.filter((f) => f.id !== id),
    }));
  }, []);

  const moveField = useCallback((id: number, direction: -1 | 1) => {
    setSchemaState((prev) => {
      const index = prev.fields.findIndex((f) => f.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= prev.fields.length) return prev;
      const fields = [...prev.fields];
      [fields[index], fields[target]] = [fields[target], fields[index]];
      return { ...prev, fields };
    });
  }, []);

  const resetSchema = useCallback(() => setSchemaState(DEFAULT_SCHEMA), []);

  const addSubmission = useCallback((values: Record<string, unknown>) => {
    const submission: Submission = {
      id:
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : String(Date.now()),
      submittedAt: new Date().toISOString(),
      values,
    };
    setSubmissions((prev) => [submission, ...prev]);
  }, []);

  const clearSubmissions = useCallback(() => setSubmissions([]), []);

  const value = useMemo<FormBuilderState>(
    () => ({
      schema,
      submissions,
      hydrated,
      setSchema,
      updateField,
      addField,
      removeField,
      moveField,
      resetSchema,
      addSubmission,
      clearSubmissions,
    }),
    [
      schema,
      submissions,
      hydrated,
      setSchema,
      updateField,
      addField,
      removeField,
      moveField,
      resetSchema,
      addSubmission,
      clearSubmissions,
    ],
  );

  return (
    <FormBuilderContext.Provider value={value}>
      {children}
    </FormBuilderContext.Provider>
  );
}

export function useFormBuilder(): FormBuilderState {
  const ctx = useContext(FormBuilderContext);
  if (!ctx) {
    throw new Error('useFormBuilder must be used within a FormBuilderProvider');
  }
  return ctx;
}
