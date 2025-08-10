import React, { useState, useEffect } from 'react';
import {
  Paper,
  TextField,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Checkbox,
  FormGroup,
  Select,
  MenuItem,
  InputLabel,
  Button,
  Typography,
  Box,
  Alert,
  Stack,
  Divider,
} from '@mui/material';
import { FormField, FormSchema } from '../../types/form.types';
import { validateField } from '../../utils/validation';
import { calculateDerivedValue } from '../../utils/derivedFields';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import { updatePreviewData } from '../../store/formSlice';

interface FormRendererProps {
  form: FormSchema;
  readonly?: boolean;
}

const FormRenderer: React.FC<FormRendererProps> = ({ form, readonly = false }) => {
  const dispatch = useDispatch();
  const { previewData } = useSelector((state: RootState) => state.form);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Styles for rounded input fields
  const inputStyles = {
    '& .MuiOutlinedInput-root': {
      borderRadius: 2,
    }
  };

  // Initialize form data with default values
  useEffect(() => {
    const initialData: Record<string, any> = {};
    form.fields.forEach(field => {
      if (!field.isDerived) {
        initialData[field.id] = field.defaultValue || '';
      }
    });

    // Set initial data if previewData is empty
    Object.keys(initialData).forEach(fieldId => {
      if (!(fieldId in previewData)) {
        dispatch(updatePreviewData({ fieldId, value: initialData[fieldId] }));
      }
    });
  }, [form.fields, previewData, dispatch]);

  // Calculate derived fields whenever parent fields change
  useEffect(() => {
    const derivedFields = form.fields.filter(field => field.isDerived);

    derivedFields.forEach(field => {
      const calculatedValue = calculateDerivedValue(field, previewData, form.fields);
      if (previewData[field.id] !== calculatedValue) {
        dispatch(updatePreviewData({ fieldId: field.id, value: calculatedValue }));
      }
    });
  }, [previewData, form.fields, dispatch]);

  const handleFieldChange = (fieldId: string, value: any) => {
    if (readonly) return;

    dispatch(updatePreviewData({ fieldId, value }));

    // Clear errors for this field
    if (errors[fieldId]) {
      setErrors(prev => ({ ...prev, [fieldId]: [] }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string[]> = {};
    let hasErrors = false;

    form.fields.forEach(field => {
      if (!field.isDerived) { // Don't validate derived fields
        const fieldErrors = validateField(previewData[field.id], field.validationRules);
        if (fieldErrors.length > 0) {
          newErrors[field.id] = fieldErrors;
          hasErrors = true;
        }
      }
    });

    setErrors(newErrors);
    return !hasErrors;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (readonly) return;

    setIsSubmitting(true);

    if (validateForm()) {
      // Simulate form submission
      setTimeout(() => {
        alert('Form submitted successfully! (This is a demo)');
        setIsSubmitting(false);
      }, 1000);
    } else {
      setIsSubmitting(false);
    }
  };

  const renderField = (field: FormField) => {
    const fieldValue = previewData[field.id] || '';
    const fieldErrors = errors[field.id] || [];
    const hasError = fieldErrors.length > 0;

    const commonProps = {
      required: field.required,
      error: hasError,
      helperText: hasError ? fieldErrors[0] : undefined,
      disabled: readonly || field.isDerived,
    };

    switch (field.type) {
      case 'text':
        return (
          <TextField
            key={field.id}
            fullWidth
            label={field.label}
            value={fieldValue}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            sx={inputStyles}
            {...commonProps}
          />
        );

      case 'number':
        return (
          <TextField
            key={field.id}
            fullWidth
            type="number"
            label={field.label}
            value={fieldValue}
            onChange={(e) => handleFieldChange(field.id, parseFloat(e.target.value) || '')}
            sx={inputStyles}
            {...commonProps}
          />
        );

      case 'textarea':
        return (
          <TextField
            key={field.id}
            fullWidth
            multiline
            rows={4}
            label={field.label}
            value={fieldValue}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            sx={inputStyles}
            {...commonProps}
          />
        );

      case 'date':
        return (
          <TextField
            key={field.id}
            fullWidth
            type="date"
            label={field.label}
            value={fieldValue}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            InputLabelProps={{ shrink: true }}
            sx={inputStyles}
            {...commonProps}
          />
        );

      case 'select':
        return (
          <FormControl 
            key={field.id} 
            fullWidth 
            error={hasError} 
            disabled={commonProps.disabled}
            sx={inputStyles}
          >
            <InputLabel>{field.label}</InputLabel>
            <Select
              value={fieldValue}
              label={field.label}
              onChange={(e) => handleFieldChange(field.id, e.target.value)}
            >
              {field.options?.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
            {hasError && (
              <Typography variant="caption" color="error" sx={{ ml: 2, mt: 0.5 }}>
                {fieldErrors[0]}
              </Typography>
            )}
          </FormControl>
        );

      case 'radio':
        return (
          <FormControl key={field.id} error={hasError} disabled={commonProps.disabled}>
            <FormLabel component="legend">{field.label}</FormLabel>
            <RadioGroup
              value={fieldValue}
              onChange={(e) => handleFieldChange(field.id, e.target.value)}
            >
              {field.options?.map((option) => (
                <FormControlLabel
                  key={option.value}
                  value={option.value}
                  control={<Radio />}
                  label={option.label}
                />
              ))}
            </RadioGroup>
            {hasError && (
              <Typography variant="caption" color="error">
                {fieldErrors[0]}
              </Typography>
            )}
          </FormControl>
        );

      case 'checkbox':
        return (
          <FormControl key={field.id} error={hasError} disabled={commonProps.disabled}>
            <FormLabel component="legend">{field.label}</FormLabel>
            <FormGroup>
              {field.options?.map((option) => (
                <FormControlLabel
                  key={option.value}
                  control={
                    <Checkbox
                      checked={Array.isArray(fieldValue) && fieldValue.includes(option.value)}
                      onChange={(e) => {
                        const currentValues = Array.isArray(fieldValue) ? fieldValue : [];
                        if (e.target.checked) {
                          handleFieldChange(field.id, [...currentValues, option.value]);
                        } else {
                          handleFieldChange(field.id, currentValues.filter(v => v !== option.value));
                        }
                      }}
                    />
                  }
                  label={option.label}
                />
              ))}
            </FormGroup>
            {hasError && (
              <Typography variant="caption" color="error">
                {fieldErrors[0]}
              </Typography>
            )}
          </FormControl>
        );

      default:
        return null;
    }
  };

  if (!form || form.fields.length === 0) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center', bgcolor: 'rgba(25, 118, 210, 0.05)', borderRadius: 3 }}>
        <Typography variant="h6" color="text.secondary">
          No form to preview
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Create a form first to see the preview
        </Typography>
      </Paper>
    );
  }

  const sortedFields = [...form.fields].sort((a, b) => a.order - b.order);

  return (
    <Paper sx={{
      p: 3,
      borderRadius: 3,
      background: 'linear-gradient(135deg, rgba(25,118,210,0.1) 0%, rgba(0,0,0,0.8) 100%)'
    }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom sx={{ color: 'primary.main', fontWeight: 'bold' }}>
          {form.name || 'Untitled Form'}
        </Typography>
        <Divider />
      </Box>

      {readonly && (
        <Alert severity="info" sx={{ mb: 3, borderRadius: 3 }}>
          This is a read-only preview of your form. Fields marked as "Derived" will calculate automatically.
        </Alert>
      )}

      <form onSubmit={handleSubmit}>
        <Stack spacing={3}>
          {sortedFields.map((field) => (
            <Box key={field.id}>
              {renderField(field)}
              {field.isDerived && (
                <Typography variant="caption" color="info.main" sx={{ ml: 1, mt: 0.5, display: 'block' }}>
                  ✨ This field is calculated automatically
                </Typography>
              )}
            </Box>
          ))}

          {!readonly && (
            <Box sx={{ pt: 2 }}>
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={isSubmitting}
                sx={{
                  px: 4,
                  py: 1.5,
                  borderRadius: 3,
                  background: 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)',
                  '&:hover': {
                    background: 'linear-gradient(45deg, #1565c0 30%, #1976d2 90%)',
                  }
                }}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Form'}
              </Button>
            </Box>
          )}
        </Stack>
      </form>
    </Paper>
  );
};

export default FormRenderer;
