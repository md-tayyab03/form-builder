import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  Box,
  Typography,
  IconButton,
  Paper,
  Stack,
  Chip,
  Autocomplete,
} from '@mui/material';
import { Add, Delete, Close } from '@mui/icons-material';
import { FormField, ValidationRule, SelectOption, DerivedFieldConfig } from '../../types/form.types';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import { getDerivedFieldOptions } from '../../utils/derivedFields';

interface FieldConfigurationProps {
  open: boolean;
  field: FormField | null;
  onClose: () => void;
  onSave: (field: FormField) => void;
}

const FieldConfiguration: React.FC<FieldConfigurationProps> = ({
  open,
  field,
  onClose,
  onSave,
}) => {
  const { currentForm } = useSelector((state: RootState) => state.form);
  const [formData, setFormData] = useState<Partial<FormField>>({});
  const [options, setOptions] = useState<SelectOption[]>([]);
  const [validationRules, setValidationRules] = useState<ValidationRule[]>([]);
  const [derivedConfig, setDerivedConfig] = useState<DerivedFieldConfig | null>(null);

  React.useEffect(() => {
    if (field) {
      setFormData(field);
      setOptions(field.options || []);
      setValidationRules(field.validationRules || []);
      setDerivedConfig(field.derivedConfig || null);
    } else {
      setFormData({
        type: 'text',
        label: '',
        required: false,
        defaultValue: '',
        isDerived: false,
      });
      setOptions([]);
      setValidationRules([]);
      setDerivedConfig(null);
    }
  }, [field, open]);

  const handleSave = () => {
    if (!formData.label?.trim()) return;

    const newField: FormField = {
      id: field?.id || '',
      type: formData.type || 'text',
      label: formData.label,
      required: formData.required || false,
      defaultValue: formData.defaultValue,
      validationRules,
      options: ['select', 'radio', 'checkbox'].includes(formData.type || '') ? options : undefined,
      isDerived: formData.isDerived || false,
      derivedConfig: formData.isDerived ? derivedConfig || undefined : undefined,
      order: field?.order || 0,
    };

    onSave(newField);
    onClose();
  };

  const addOption = () => {
    setOptions([...options, { label: '', value: '' }]);
  };

  const updateOption = (index: number, updates: Partial<SelectOption>) => {
    const updatedOptions = [...options];
    updatedOptions[index] = { ...updatedOptions[index], ...updates };
    setOptions(updatedOptions);
  };

  const removeOption = (index: number) => {
    setOptions(options.filter((_, i) => i !== index));
  };

  const addValidationRule = () => {
    setValidationRules([
      ...validationRules,
      { type: 'required', message: 'This field is required' },
    ]);
  };

  const updateValidationRule = (index: number, updates: Partial<ValidationRule>) => {
    const updatedRules = [...validationRules];
    updatedRules[index] = { ...updatedRules[index], ...updates };
    setValidationRules(updatedRules);
  };

  const removeValidationRule = (index: number) => {
    setValidationRules(validationRules.filter((_, i) => i !== index));
  };

  const availableParentFields = currentForm?.fields.filter(f => 
    f.id !== field?.id && !f.isDerived
  ) || [];

  const derivedOptions = getDerivedFieldOptions();

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6">
          {field ? 'Edit Field' : 'Add New Field'}
        </Typography>
        <IconButton onClick={onClose}>
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={3}>
          {/* Basic Field Configuration */}
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>Basic Configuration</Typography>
            <Stack spacing={2}>
              <FormControl fullWidth>
                <InputLabel id="field-type-label">Field Type</InputLabel>
                <Select
                  labelId="field-type-label"
                  id="field-type-select"
                  value={formData.type || 'text'}
                  label="Field Type"
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                >
                  <MenuItem value="text">Text</MenuItem>
                  <MenuItem value="number">Number</MenuItem>
                  <MenuItem value="textarea">Textarea</MenuItem>
                  <MenuItem value="select">Select</MenuItem>
                  <MenuItem value="radio">Radio</MenuItem>
                  <MenuItem value="checkbox">Checkbox</MenuItem>
                  <MenuItem value="date">Date</MenuItem>
                </Select>
              </FormControl>

              <TextField
                fullWidth
                label="Field Label"
                value={formData.label || ''}
                onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                required
              />

              <TextField
                fullWidth
                label="Default Value"
                value={formData.defaultValue || ''}
                onChange={(e) => setFormData({ ...formData, defaultValue: e.target.value })}
              />

              <FormControlLabel
                control={
                  <Switch
                    checked={formData.required || false}
                    onChange={(e) => setFormData({ ...formData, required: e.target.checked })}
                  />
                }
                label="Required Field"
              />

              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isDerived || false}
                    onChange={(e) => setFormData({ ...formData, isDerived: e.target.checked })}
                  />
                }
                label="Derived Field"
              />
            </Stack>
          </Paper>

          {/* Options for Select/Radio/Checkbox */}
          {['select', 'radio', 'checkbox'].includes(formData.type || '') && (
            <Paper sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">Options</Typography>
                <Button startIcon={<Add />} onClick={addOption} variant="outlined" size="small">
                  Add Option
                </Button>
              </Box>
              <Stack spacing={2}>
                {options.map((option, index) => (
                  <Box key={index} sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                    <TextField
                      size="small"
                      label="Label"
                      value={option.label}
                      onChange={(e) => updateOption(index, { label: e.target.value })}
                      sx={{ flex: 1 }}
                    />
                    <TextField
                      size="small"
                      label="Value"
                      value={option.value}
                      onChange={(e) => updateOption(index, { value: e.target.value })}
                      sx={{ flex: 1 }}
                    />
                    <IconButton onClick={() => removeOption(index)} color="error" size="small">
                      <Delete />
                    </IconButton>
                  </Box>
                ))}
              </Stack>
            </Paper>
          )}

          {/* Derived Field Configuration */}
          {formData.isDerived && (
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>Derived Field Configuration</Typography>
              <Stack spacing={2}>
                <FormControl fullWidth>
                  <InputLabel id="calculation-type-label">Calculation Type</InputLabel>
                  <Select
                    labelId="calculation-type-label"
                    id="calculation-type-select"
                    value={derivedConfig?.formula || ''}
                    label="Calculation Type"
                    onChange={(e) => {
                      const selectedOption = derivedOptions.find(opt => opt.value === e.target.value);
                      setDerivedConfig({
                        parentFields: derivedConfig?.parentFields || [],
                        formula: e.target.value,
                        description: selectedOption?.description || '',
                      });
                    }}
                  >
                    {derivedOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <Autocomplete
                  multiple
                  options={availableParentFields}
                  getOptionLabel={(option) => option.label}
                  value={availableParentFields.filter(f => 
                    derivedConfig?.parentFields.includes(f.id)
                  )}
                  onChange={(_, newValue) => {
                    setDerivedConfig({
                      ...derivedConfig!,
                      parentFields: newValue.map(f => f.id),
                    });
                  }}
                  renderTags={(tagValue, getTagProps) =>
                    tagValue.map((option, index) => (
                      <Chip
                        label={option.label}
                        {...getTagProps({ index })}
                        key={option.id}
                        size="small"
                      />
                    ))
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Parent Fields"
                      placeholder="Select fields this depends on"
                    />
                  )}
                />

                {derivedConfig?.formula === 'custom' && (
                  <TextField
                    fullWidth
                    label="Custom Formula"
                    multiline
                    rows={3}
                    value={derivedConfig.description}
                    onChange={(e) => setDerivedConfig({
                      ...derivedConfig,
                      description: e.target.value,
                      formula: `custom:${e.target.value}`,
                    })}
                    helperText="Enter JavaScript expression using parent field names"
                  />
                )}

                {derivedConfig?.description && derivedConfig.formula !== 'custom' && (
                  <Typography variant="body2" color="text.secondary">
                    {derivedConfig.description}
                  </Typography>
                )}
              </Stack>
            </Paper>
          )}

          {/* Validation Rules */}
          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">Validation Rules</Typography>
              <Button startIcon={<Add />} onClick={addValidationRule} variant="outlined" size="small">
                Add Rule
              </Button>
            </Box>
            <Stack spacing={2}>
              {validationRules.map((rule, index) => (
                <Box key={index} sx={{ border: 1, borderColor: 'divider', borderRadius: 2, p: 2 }}>
                  <Stack spacing={2}>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                      <FormControl size="small" sx={{ minWidth: 120 }}>
                        <InputLabel id={`rule-type-label-${index}`}>Rule Type</InputLabel>
                        <Select
                          labelId={`rule-type-label-${index}`}
                          id={`rule-type-select-${index}`}
                          value={rule.type}
                          label="Rule Type"
                          onChange={(e) => updateValidationRule(index, { type: e.target.value as any })}
                        >
                          <MenuItem value="required">Required</MenuItem>
                          <MenuItem value="minLength">Min Length</MenuItem>
                          <MenuItem value="maxLength">Max Length</MenuItem>
                          <MenuItem value="email">Email</MenuItem>
                          <MenuItem value="password">Password</MenuItem>
                          <MenuItem value="custom">Custom</MenuItem>
                        </Select>
                      </FormControl>

                      {['minLength', 'maxLength'].includes(rule.type) && (
                        <TextField
                          size="small"
                          type="number"
                          label="Value"
                          value={rule.value || ''}
                          onChange={(e) => updateValidationRule(index, { value: parseInt(e.target.value) })}
                        />
                      )}

                      <IconButton onClick={() => removeValidationRule(index)} color="error" size="small">
                        <Delete />
                      </IconButton>
                    </Box>

                    <TextField
                      size="small"
                      label="Error Message"
                      value={rule.message}
                      onChange={(e) => updateValidationRule(index, { message: e.target.value })}
                      fullWidth
                    />

                    {rule.type === 'custom' && (
                      <TextField
                        size="small"
                        label="Custom Validation Code"
                        value={rule.value || ''}
                        onChange={(e) => updateValidationRule(index, { value: e.target.value })}
                        multiline
                        rows={2}
                        fullWidth
                        helperText="Return true for valid, false for invalid"
                      />
                    )}
                  </Stack>
                </Box>
              ))}
            </Stack>
          </Paper>
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button 
          onClick={handleSave} 
          variant="contained" 
          disabled={!formData.label?.trim()}
        >
          {field ? 'Update Field' : 'Add Field'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default FieldConfiguration;