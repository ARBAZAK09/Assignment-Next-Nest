import { FormSchema } from '@/types/field';

/**
 * The default form definition.
 *
 * The four `fields` below are the JSON supplied with the assignment, kept
 * verbatim (id, name, fieldType, minLength, maxLength, defaultValue, required,
 * listOfValues1). The app renders entirely from this data and the user can edit
 * it live in the Designer tab.
 */
export const DEFAULT_SCHEMA: FormSchema = {
  title: 'Sign Up',
  description: 'A form rendered entirely from JSON. Edit it in the Designer tab.',
  fields: [
    {
      id: 1,
      name: 'Full Name',
      fieldType: 'TEXT',
      minLength: 1,
      maxLength: 100,
      defaultValue: 'John Doe',
      required: true,
    },
    {
      id: 2,
      name: 'Email',
      fieldType: 'TEXT',
      minLength: 1,
      maxLength: 50,
      defaultValue: 'hello@mail.com',
      required: true,
    },
    {
      id: 6,
      name: 'Gender',
      fieldType: 'LIST',
      defaultValue: '1',
      required: true,
      listOfValues1: ['Male', 'Female', 'Others'],
    },
    {
      id: 7,
      name: 'Love React?',
      fieldType: 'RADIO',
      defaultValue: '1',
      required: true,
      listOfValues1: ['Yes', 'No'],
    },
  ],
};
