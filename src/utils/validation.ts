import { ValidationRule } from '../types/form.types';

export const validateField = (value: any, rules: ValidationRule[]): string[] => {
  const errors: string[] = [];

  for (const rule of rules) {
    switch (rule.type) {
      case 'required':
        if (value === undefined || value === null || value === '' || 
            (Array.isArray(value) && value.length === 0)) {
          errors.push(rule.message);
        }
        break;

      case 'minLength':
        if (
          value &&
          typeof value === 'string' &&
          typeof rule.value === 'number' &&
          value.length < rule.value
        ) {
          errors.push(rule.message);
        }
        break;

      case 'maxLength':
        if (
          value &&
          typeof value === 'string' &&
          typeof rule.value === 'number' &&
          value.length > rule.value
        ) {
          errors.push(rule.message);
        }
        break;

      case 'email':
        if (value && typeof value === 'string') {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(value)) {
            errors.push(rule.message);
          }
        }
        break;

      case 'password':
        if (value && typeof value === 'string') {
          const minLength = value.length >= 8;
          const hasNumber = /\d/.test(value);
          if (!minLength || !hasNumber) {
            errors.push(rule.message);
          }
        }
        break;

      case 'custom':
        if (rule.value && typeof rule.value === 'string') {
          try {
            const customFunction = new Function('value', rule.value);
            if (!customFunction(value)) {
              errors.push(rule.message);
            }
          } catch (error) {
            console.error('Custom validation error:', error);
            errors.push('Custom validation failed');
          }
        }
        break;
    }
  }

  return errors;
};

export const getDefaultValidationRules = (fieldType: string): ValidationRule[] => {
  switch (fieldType) {
    case 'email':
      return [
        { type: 'required', message: 'Email is required' },
        { type: 'email', message: 'Please enter a valid email address' }
      ];
    case 'password':
      return [
        { type: 'required', message: 'Password is required' },
        { type: 'password', message: 'Password must be at least 8 characters and contain a number' }
      ];
    default:
      return [];
  }
};