import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  Paper,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Alert,
  Fab,
  Tooltip,
  Snackbar,
} from '@mui/material';
import { Add, Save, Preview } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { RootState } from '../store/store';
import {
  createNewForm,
  updateFormName,
  addField,
  updateField,
  deleteField,
  reorderFields,
  saveForm,
} from '../store/formSlice';
import { FormField } from '../types/form.types';
import { saveFormToStorage } from '../utils/localStorage';
import FieldConfiguration from '../components/FormBuilder/FieldConfiguration';
import FieldsList from '../components/FormBuilder/FieldsList';

const CreateForm: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentForm, isEditing } = useSelector((state: RootState) => state.form);

  const [isFieldDialogOpen, setIsFieldDialogOpen] = useState(false);
  const [editingField, setEditingField] = useState<FormField | null>(null);
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  // Initialize new form if none exists
  useEffect(() => {
    if (!currentForm) {
      dispatch(createNewForm());
    }
  }, [currentForm, dispatch]);

  // Update form name when current form changes
  useEffect(() => {
    if (currentForm) {
      setFormName(currentForm.name);
    }
  }, [currentForm]);

  const handleAddField = () => {
    setEditingField(null);
    setIsFieldDialogOpen(true);
  };

  const handleEditField = (field: FormField) => {
    setEditingField(field);
    setIsFieldDialogOpen(true);
  };

  const handleSaveField = (field: FormField) => {
    if (editingField) {
      dispatch(updateField({ fieldId: editingField.id, updates: field }));
      setSnackbar({ open: true, message: 'Field updated successfully!' });
    } else {
      dispatch(addField(field));
      setSnackbar({ open: true, message: 'Field added successfully!' });
    }
    setIsFieldDialogOpen(false);
    setEditingField(null);
  };

  const handleDeleteField = (fieldId: string) => {
    if (window.confirm('Are you sure you want to delete this field?')) {
      dispatch(deleteField(fieldId));
      setSnackbar({ open: true, message: 'Field deleted successfully!' });
    }
  };

  const handleReorderFields = (dragIndex: number, hoverIndex: number) => {
    dispatch(reorderFields({ dragIndex, hoverIndex }));
  };

  const handleFormNameChange = (name: string) => {
    setFormName(name);
    dispatch(updateFormName(name));
  };

  const handleSaveForm = () => {
    if (!currentForm) return;

    if (currentForm.fields.length === 0) {
      setSnackbar({ open: true, message: 'Please add at least one field before saving!' });
      return;
    }

    setIsSaveDialogOpen(true);
  };

  const confirmSaveForm = () => {
    if (!currentForm || !formName.trim()) return;

    const updatedForm = { ...currentForm, name: formName.trim() };
    dispatch(saveForm());
    saveFormToStorage(updatedForm);

    setIsSaveDialogOpen(false);
    setSnackbar({ open: true, message: 'Form saved successfully!' });
  };

  const handlePreview = () => {
    if (!currentForm || currentForm.fields.length === 0) {
      setSnackbar({ open: true, message: 'Please add fields to preview the form!' });
      return;
    }
    navigate('/preview');
  };

  const handleNewForm = () => {
    if (currentForm && currentForm.fields.length > 0 && isEditing) {
      if (window.confirm('You have unsaved changes. Are you sure you want to create a new form?')) {
        dispatch(createNewForm());
        setFormName('');
      }
    } else {
      dispatch(createNewForm());
      setFormName('');
    }
  };

  if (!currentForm) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <Typography>Loading...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Paper sx={{ p: 3, mb: 3, borderRadius: 3, background: 'linear-gradient(135deg, rgba(25,118,210,0.1) 0%, rgba(0,0,0,0.8) 100%)' }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
              Form Builder
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Create dynamic forms with custom fields and validation rules
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Stack direction="row" spacing={2} justifyContent={{ xs: 'flex-start', md: 'flex-end' }}>
              <Button
                variant="outlined"
                onClick={handleNewForm}
                sx={{ minWidth: 120 }}
              >
                New Form
              </Button>
              <Button
                variant="outlined"
                startIcon={<Preview />}
                onClick={handlePreview}
                disabled={!currentForm.fields.length}
                sx={{ minWidth: 120 }}
              >
                Preview
              </Button>
              <Button
                variant="contained"
                startIcon={<Save />}
                onClick={handleSaveForm}
                disabled={!currentForm.fields.length}
                sx={{ minWidth: 120 }}
              >
                Save Form
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {/* Form Name */}
      <Paper sx={{ p: 3, mb: 3, borderRadius: 3 ,  background: 'linear-gradient(135deg, rgba(89, 113, 138, 0.1) 0%, rgba(0,0,0,0.8) 100%)'}}>
        <TextField
          fullWidth
          label="Form Name"
          value={formName}
          onChange={(e) => handleFormNameChange(e.target.value)}
          placeholder="Enter a name for your form"
          variant="outlined"
          sx={{
            '& .MuiOutlinedInput-root': {
              '&.Mui-focused fieldset': {
                borderColor: 'primary.main',
                borderWidth: 2,
                borderRadius: 1.5,
              },
            },
          }}
        />
      </Paper>

      {/* Form Status */}
      {isEditing && currentForm.fields.length > 0 && (
        <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
          Form has unsaved changes. Don't forget to save your work!
        </Alert>
      )}

      {/* Fields List */}
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              Form Fields
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={handleAddField}
              sx={{
                borderRadius: 2,
                px: 3,
                background: 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #1565c0 30%, #1976d2 90%)',
                }
              }}
            >
              Add Field
            </Button>
          </Box>

          <FieldsList
            fields={currentForm.fields}
            onEdit={handleEditField}
            onDelete={handleDeleteField}
            onReorder={handleReorderFields}
          />
        </Grid>
      </Grid>

      {/* Floating Add Button */}
      <Tooltip title="Add New Field" placement="left">
        <Fab
          color="primary"
          onClick={handleAddField}
          sx={{
            position: 'fixed',
            bottom: 100,
            right: 24,
            background: 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)',
            '&:hover': {
              background: 'linear-gradient(45deg, #1565c0 30%, #1976d2 90%)',
            }
          }}
        >
          <Add />
        </Fab>
      </Tooltip>

      {/* Field Configuration Dialog */}
      <FieldConfiguration
        open={isFieldDialogOpen}
        field={editingField}
        onClose={() => {
          setIsFieldDialogOpen(false);
          setEditingField(null);
        }}
        onSave={handleSaveField}
      />

      {/* Save Form Dialog */}
      <Dialog
        open={isSaveDialogOpen}
        onClose={() => setIsSaveDialogOpen(false)}
        PaperProps={{ sx: { borderRadius: 4 } }}
      >
        <DialogTitle>Save Form</DialogTitle>
        <DialogContent>
          <Typography variant="body1" gutterBottom>
            Save this form to localStorage? You can access it later from "My Forms".
          </Typography>
          <TextField
            fullWidth
            label="Form Name"
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            margin="normal"
            autoFocus
          />
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Fields: {currentForm.fields.length} |
            Required: {currentForm.fields.filter(f => f.required).length} |
            Derived: {currentForm.fields.filter(f => f.isDerived).length}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsSaveDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={confirmSaveForm}
            variant="contained"
            disabled={!formName.trim()}
          >
            Save Form
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
      />
    </Box>
  );
};

export default CreateForm;