export interface ValidationRule {
  type: 'required' | 'minLength' | 'maxLength' | 'min' | 'max' | 'email' | 'password' | 'number' | 'custom';
  message: string;
  value?: number | string;
}

export interface SelectOption {
  label: string;
  value: string;
}

export interface DerivedFieldConfig {
  parentFields: string[];
  formula: string; // JavaScript expression
  description: string;
}

export interface FormField {
  id: string;
  type: 'text' | 'number' | 'textarea' | 'select' | 'radio' | 'checkbox' | 'date';
  label: string;
  required: boolean;
  defaultValue?: any;
  validationRules: ValidationRule[];
  options?: SelectOption[]; // For select, radio, checkbox
  isDerived: boolean;
  derivedConfig?: DerivedFieldConfig;
  order: number;
}

export interface FormSchema {
  id: string;
  name: string;
  fields: FormField[];
  createdAt: string;
  updatedAt: string;
}

export interface FormState {
  currentForm: FormSchema | null;
  savedForms: FormSchema[];
  isEditing: boolean;
  previewData: Record<string, any>;
}

export interface FieldError {
  fieldId: string;
  message: string;
}