import React, { useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Stack,
  Alert,
  Chip,
  Grid,
  Card,
  CardContent,
} from '@mui/material';
import { ArrowBack, Edit, Refresh } from '@mui/icons-material';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { RootState } from '../store/store';
import { clearPreviewData } from '../store/formSlice';
import FormRenderer from '../components/FormPreview/FormRenderer';

const PreviewForm: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentForm } = useSelector((state: RootState) => state.form);

  useEffect(() => {
    // Clear preview data when component mounts
    dispatch(clearPreviewData());
  }, [dispatch]);

  const handleBackToBuilder = () => {
    navigate('/create');
  };

  const handleResetForm = () => {
    if (window.confirm('Are you sure you want to reset all form data?')) {
      dispatch(clearPreviewData());
    }
  };

  if (!currentForm) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Paper sx={{ p: 4, maxWidth: 600, mx: 'auto' , borderRadius: 3 }}>
          <Typography variant="h5" gutterBottom color="text.secondary">
            No Form to Preview
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Create a form first or select one from your saved forms to preview it.
          </Typography>
          <Stack direction="row" spacing={2} justifyContent="center">
            <Button
              variant="contained"
              onClick={() => navigate('/create')}
              startIcon={<Edit />}
            >
              Create Form
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate('/myforms')}
            >
              My Forms
            </Button>
          </Stack>
        </Paper>
      </Box>
    );
  }

  const derivedFieldsCount = currentForm.fields.filter(f => f.isDerived).length;
  const requiredFieldsCount = currentForm.fields.filter(f => f.required).length;
  const totalValidationRules = currentForm.fields.reduce((acc, field) => 
    acc + field.validationRules.length, 0
  );

  return (
    <Box>
      {/* Header */}
      <Paper sx={{ p: 3, mb: 3,borderRadius: 3, background: 'linear-gradient(135deg, rgba(25,118,210,0.1) 0%, rgba(0,0,0,0.8) 100%)' }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={8}>
            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
              <Button
                variant="outlined"
                startIcon={<ArrowBack />}
                onClick={handleBackToBuilder}
                size="small"
              >
                Back to Builder
              </Button>
              <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                Form Preview
              </Typography>
            </Stack>
            <Typography variant="body1" color="text.secondary">
              Test your form as an end user would see it. All validations and derived fields are active.
            </Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Stack direction="row" spacing={2} justifyContent={{ xs: 'flex-start', md: 'flex-end' }}>
              <Button
                variant="outlined"
                startIcon={<Refresh />}
                onClick={handleResetForm}
                size="small"
              >
                Reset Form
              </Button>
              <Button
                variant="contained"
                startIcon={<Edit />}
                onClick={handleBackToBuilder}
              >
                Edit Form
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {/* Form Statistics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'rgba(25, 118, 210, 0.1)', border: '1px solid rgba(25, 118, 210, 0.3)' }}>
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h4" color="primary.main" fontWeight="bold">
                {currentForm.fields.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Fields
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'rgba(244, 67, 54, 0.1)', border: '1px solid rgba(244, 67, 54, 0.3)' }}>
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h4" color="error.main" fontWeight="bold">
                {requiredFieldsCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Required Fields
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'rgba(33, 150, 243, 0.1)', border: '1px solid rgba(33, 150, 243, 0.3)' }}>
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h4" color="info.main" fontWeight="bold">
                {derivedFieldsCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Derived Fields
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'rgba(76, 175, 80, 0.1)', border: '1px solid rgba(76, 175, 80, 0.3)' }}>
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h4" color="success.main" fontWeight="bold">
                {totalValidationRules}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Validation Rules
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Form Features Alert */}
      {(derivedFieldsCount > 0 || requiredFieldsCount > 0) && (
        <Alert 
          severity="info" 
          sx={{ mb: 3, bgcolor: 'rgba(25, 118, 210, 0.1)', border: '1px solid rgba(25, 118, 210, 0.3)' }}
        >
          <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center">
            <Typography variant="body2">This form includes:</Typography>
            {derivedFieldsCount > 0 && (
              <Chip 
                label={`${derivedFieldsCount} Derived Field${derivedFieldsCount > 1 ? 's' : ''}`}
                size="small" 
                color="info" 
                variant="outlined" 
              />
            )}
            {requiredFieldsCount > 0 && (
              <Chip 
                label={`${requiredFieldsCount} Required Field${requiredFieldsCount > 1 ? 's' : ''}`}
                size="small" 
                color="error" 
                variant="outlined" 
              />
            )}
            {totalValidationRules > 0 && (
              <Chip 
                label={`${totalValidationRules} Validation Rule${totalValidationRules > 1 ? 's' : ''}`}
                size="small" 
                color="success" 
                variant="outlined" 
              />
            )}
          </Stack>
        </Alert>
      )}

      {/* Form Preview */}
      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <FormRenderer form={currentForm} />
        </Grid>
        
        {/* Form Information Sidebar */}
        <Grid item xs={12} lg={4}>
          <Paper sx={{ p: 3, position: 'sticky', top: 20 , borderRadius: 3 }}>
            <Typography variant="h6" gutterBottom color="primary.main">
              Form Information
            </Typography>
            
            <Stack spacing={2}>
              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Form Name
                </Typography>
                <Typography variant="body1">
                  {currentForm.name || 'Untitled Form'}
                </Typography>
              </Box>

              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Created
                </Typography>
                <Typography variant="body2">
                  {new Date(currentForm.createdAt).toLocaleDateString()}
                </Typography>
              </Box>

              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Last Updated
                </Typography>
                <Typography variant="body2">
                  {new Date(currentForm.updatedAt).toLocaleDateString()}
                </Typography>
              </Box>

              <Box>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Field Types Used
                </Typography>
                <Stack direction="row" flexWrap="wrap" gap={0.5}>
                  {Array.from(new Set(currentForm.fields.map(f => f.type))).map(type => (
                    <Chip 
                      key={type}
                      label={type.toUpperCase()} 
                      size="small" 
                      variant="outlined"
                      color="primary"
                    />
                  ))}
                </Stack>
              </Box>

              {derivedFieldsCount > 0 && (
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Derived Fields
                  </Typography>
                  <Stack spacing={1}>
                    {currentForm.fields
                      .filter(f => f.isDerived)
                      .map(field => (
                        <Paper key={field.id} variant="outlined" sx={{ p: 1.5, bgcolor: 'rgba(33, 150, 243, 0.05)' }}>
                          <Typography variant="body2" fontWeight="medium">
                            {field.label}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Formula: {field.derivedConfig?.formula}
                          </Typography>
                        </Paper>
                      ))}
                  </Stack>
                </Box>
              )}

              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Tips
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  • Fill in the form to test validations<br />
                  • Derived fields update automatically<br />
                  • Try submitting with missing required fields<br />
                  • Use the reset button to clear all data
                </Typography>
              </Box>
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default PreviewForm;