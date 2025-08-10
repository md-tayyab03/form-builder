import { FormField } from '../types/form.types';
import { differenceInYears, parseISO, isValid } from 'date-fns';

export const calculateDerivedValue = (
  field: FormField,
  formData: Record<string, any>,
  allFields: FormField[]
): any => {
  if (!field.isDerived || !field.derivedConfig) {
    return field.defaultValue;
  }

  const { parentFields, formula } = field.derivedConfig;
  
  // Get parent field values
  const parentValues: Record<string, any> = {};
  parentFields.forEach(parentFieldId => {
    const parentField = allFields.find(f => f.id === parentFieldId);
    if (parentField) {
      parentValues[parentField.label.replace(/\s+/g, '_')] = formData[parentFieldId];
    }
  });

  try {
    // Common derived field calculations
    if (formula.includes('age_from_dob')) {
      const dobField = parentFields[0];
      const dob = formData[dobField];
      if (dob) {
        const dobDate = parseISO(dob);
        if (isValid(dobDate)) {
          return differenceInYears(new Date(), dobDate);
        }
      }
      return 0;
    }

    if (formula.includes('full_name')) {
      const firstName = formData[parentFields[0]] || '';
      const lastName = formData[parentFields[1]] || '';
      return `${firstName} ${lastName}`.trim();
    }

    if (formula.includes('total_sum')) {
      let sum = 0;
      parentFields.forEach(fieldId => {
        const value = parseFloat(formData[fieldId]) || 0;
        sum += value;
      });
      return sum;
    }

    if (formula.includes('percentage')) {
      const numerator = parseFloat(formData[parentFields[0]]) || 0;
      const denominator = parseFloat(formData[parentFields[1]]) || 1;
      return denominator !== 0 ? ((numerator / denominator) * 100).toFixed(2) : 0;
    }

    // Custom formula evaluation (be cautious with eval)
    if (formula.startsWith('custom:')) {
      const customFormula = formula.replace('custom:', '');
      const safeFormula = customFormula.replace(/[^a-zA-Z0-9+\-*/._()\s]/g, '');
      
      // Replace field names with their values
      let processedFormula = safeFormula;
      Object.keys(parentValues).forEach(key => {
        const regex = new RegExp(key, 'g');
        processedFormula = processedFormula.replace(regex, parentValues[key] || 0);
      });

      // Simple mathematical operations only
      if (/^[0-9+\-*/._()\s]+$/.test(processedFormula)) {
        return eval(processedFormula);
      }
    }

  } catch (error) {
    console.error('Error calculating derived value:', error);
  }

  return field.defaultValue || '';
};

export const getDerivedFieldOptions = () => [
  {
    value: 'age_from_dob',
    label: 'Calculate Age from Date of Birth',
    description: 'Automatically calculates age based on date of birth field',
  },
  {
    value: 'full_name',
    label: 'Combine Full Name',
    description: 'Combines first name and last name fields',
  },
  {
    value: 'total_sum',
    label: 'Sum of Numbers',
    description: 'Adds up values from selected number fields',
  },
  {
    value: 'percentage',
    label: 'Calculate Percentage',
    description: 'Calculates percentage from two number fields',
  },
  {
    value: 'custom',
    label: 'Custom Formula',
    description: 'Define your own calculation formula',
  },
];