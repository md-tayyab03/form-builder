import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Grid,
  Card,
  CardContent,
  CardActions,
  IconButton,
  Chip,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Menu,
  MenuItem,
  Fade,
  Alert,
} from '@mui/material';
import {
  Add,
  Preview,
  Edit,
  Delete,
  MoreVert,
  FileCopy,
  DateRange,
  Description,
  Functions,
  Star,
  StarBorder,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { RootState } from '../store/store';
import { loadSavedForms, loadForm} from '../store/formSlice';
import { getFormsFromStorage, deleteFormFromStorage } from '../utils/localStorage';
import { FormSchema } from '../types/form.types';

const MyForms: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { savedForms } = useSelector((state: RootState) => state.form);

  const [selectedForm, setSelectedForm] = useState<FormSchema | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    // Load forms from localStorage
    const forms = getFormsFromStorage();
    dispatch(loadSavedForms(forms));

    // Load favorites from localStorage
    const savedFavorites = localStorage.getItem('form_favorites');
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites));
    }
  }, [dispatch]);

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, form: FormSchema) => {
    setAnchorEl(event.currentTarget);
    setSelectedForm(form);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedForm(null);
  };

  const handlePreviewForm = (form: FormSchema) => {
    dispatch(loadForm(form.id));
    navigate('/preview');
    handleMenuClose();
  };

  const handleEditForm = (form: FormSchema) => {
    dispatch(loadForm(form.id));
    navigate('/create');
    handleMenuClose();
  };

  const handleDeleteClick = (form: FormSchema) => {
    setSelectedForm(form);
    setDeleteDialogOpen(true);
    handleMenuClose();
  };

  const confirmDelete = () => {
  if (selectedForm) {
    // Delete from localStorage and get updated list
    const updatedForms = deleteFormFromStorage(selectedForm.id);

    // Update Redux state
    dispatch(loadSavedForms(updatedForms));

    // Close dialog and reset
    setDeleteDialogOpen(false);
    setSelectedForm(null);

    // Remove from favorites
    setFavorites(prev => {
      const updated = prev.filter(id => id !== selectedForm.id);
      localStorage.setItem('form_favorites', JSON.stringify(updated));
      return updated;
    });
  }
};

  

  const handleDuplicateForm = (form: FormSchema) => {
    const duplicatedForm: FormSchema = {
      ...form,
      id: `${form.id}_copy_${Date.now()}`,
      name: `${form.name} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    dispatch(loadSavedForms([...savedForms, duplicatedForm]));
    handleMenuClose();
  };

  const toggleFavorite = (formId: string) => {
    const newFavorites = favorites.includes(formId)
      ? favorites.filter(id => id !== formId)
      : [...favorites, formId];

    setFavorites(newFavorites);
    localStorage.setItem('form_favorites', JSON.stringify(newFavorites));
  };

  const sortedForms = [...savedForms].sort((a, b) => {
    // Favorites first
    const aIsFavorite = favorites.includes(a.id);
    const bIsFavorite = favorites.includes(b.id);

    if (aIsFavorite && !bIsFavorite) return -1;
    if (!aIsFavorite && bIsFavorite) return 1;

    // Then by date (newest first)
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  const getFormTypeChip = (form: FormSchema) => {
    const derivedCount = form.fields.filter(f => f.isDerived).length;
    const requiredCount = form.fields.filter(f => f.required).length;

    if (derivedCount > 0 && requiredCount > 0) return { label: 'Advanced', color: 'secondary' as const };
    if (derivedCount > 0) return { label: 'Dynamic', color: 'info' as const };
    if (requiredCount > 0) return { label: 'Validated', color: 'warning' as const };
    return { label: 'Simple', color: 'default' as const };
  };

  if (savedForms.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Paper sx={{ p: 6, maxWidth: 600, mx: 'auto', background: 'linear-gradient(135deg, rgba(25,118,210,0.1) 0%, rgba(0,0,0,0.8) 100%)' }}>
          <Description sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h4" gutterBottom color="primary.main" fontWeight="bold">
            No Forms Yet
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            Create your first form to get started. Build dynamic forms with validations,
            derived fields, and custom configurations.
          </Typography>
          <Button
            variant="contained"
            size="large"
            startIcon={<Add />}
            onClick={() => navigate('/create')}
            sx={{
              px: 4,
              py: 1.5,
              borderRadius: 2,
              background: 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)',
              '&:hover': {
                background: 'linear-gradient(45deg, #1565c0 30%, #1976d2 90%)',
              }
            }}
          >
            Create Your First Form
          </Button>
        </Paper>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Paper sx={{ p: 3, mb: 3, borderRadius: 3, background: 'linear-gradient(135deg, rgba(25,118,210,0.1) 0%, rgba(0,0,0,0.8) 100%)' }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={8}>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
              My Forms ({savedForms.length})
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Manage your saved forms. Click on any form to preview or edit it.
            </Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Stack direction="row" spacing={2} justifyContent={{ xs: 'flex-start', md: 'flex-end' }}>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => navigate('/create')}
                sx={{
                  borderRadius: 2,
                  background: 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)',
                  '&:hover': {
                    background: 'linear-gradient(45deg, #1565c0 30%, #1976d2 90%)',
                  }
                }}
              >
                New Form
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {/* Stats */}
      {savedForms.length > 0 && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'rgba(25, 118, 210, 0.1)', borderRadius: 3 }}>
              <Typography variant="h6" color="primary.main">{savedForms.length}</Typography>
              <Typography variant="caption">Total Forms</Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'rgba(244, 67, 54, 0.1)', borderRadius: 3 }}>
              <Typography variant="h6" color="error.main">{favorites.length}</Typography>
              <Typography variant="caption">Favorites</Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'rgba(76, 175, 80, 0.1)', borderRadius: 3 }}>
              <Typography variant="h6" color="success.main">
                {savedForms.reduce((acc, form) => acc + form.fields.length, 0)}
              </Typography>
              <Typography variant="caption">Total Fields</Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'rgba(33, 150, 243, 0.1)', borderRadius: 3 }}>
              <Typography variant="h6" color="info.main">
                {savedForms.reduce((acc, form) => acc + form.fields.filter(f => f.isDerived).length, 0)}
              </Typography>
              <Typography variant="caption">Derived Fields</Typography>
            </Paper>
          </Grid>
        </Grid>
      )}

      {/* Forms Grid */}
      <Grid container spacing={3}>
        {sortedForms.map((form) => {
          const isFavorite = favorites.includes(form.id);
          const formType = getFormTypeChip(form);
          const derivedCount = form.fields.filter(f => f.isDerived).length;
          const requiredCount = form.fields.filter(f => f.required).length;

          return (
            <Grid item xs={12} sm={6} md={4} key={form.id}>
              <Fade in timeout={300}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    border: isFavorite ? '2px solid #1976d2' : '1px solid rgba(255,255,255,0.1)',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 12px 24px rgba(25, 118, 210, 0.3)',
                      border: '2px solid #1976d2',
                    }
                  }}
                  onClick={() => handlePreviewForm(form)}
                >
                  <CardContent sx={{ flexGrow: 1, pb: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                      <Typography variant="h6" component="h3" sx={{
                        fontWeight: 600,
                        flex: 1,
                        mr: 1,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {form.name || 'Untitled Form'}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(form.id);
                          }}
                          sx={{ color: isFavorite ? 'warning.main' : 'text.secondary' }}
                        >
                          {isFavorite ? <Star /> : <StarBorder />}
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMenuClick(e, form);
                          }}
                        >
                          <MoreVert />
                        </IconButton>
                      </Box>
                    </Box>

                    <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                      <Chip
                        label={formType.label}
                        size="small"
                        color={formType.color}
                        variant="outlined"
                      />
                      <Chip
                        label={`${form.fields.length} fields`}
                        size="small"
                        variant="outlined"
                      />
                    </Stack>

                    <Stack spacing={1.5}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <DateRange fontSize="small" color="action" />
                        <Typography variant="body2" color="text.secondary">
                          Created: {new Date(form.createdAt).toLocaleDateString()}
                        </Typography>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Description fontSize="small" color="action" />
                        <Typography variant="body2" color="text.secondary">
                          Last updated: {new Date(form.updatedAt).toLocaleDateString()}
                        </Typography>
                      </Box>

                      {derivedCount > 0 && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Functions fontSize="small" color="info" />
                          <Typography variant="body2" color="info.main">
                            {derivedCount} derived field{derivedCount > 1 ? 's' : ''}
                          </Typography>
                        </Box>
                      )}

                      {requiredCount > 0 && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body2" color="error.main">
                            • {requiredCount} required field{requiredCount > 1 ? 's' : ''}
                          </Typography>
                        </Box>
                      )}
                    </Stack>

                    {/* Field Types Preview */}
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="caption" color="text.secondary" gutterBottom>
                        Field Types:
                      </Typography>
                      <Stack direction="row" flexWrap="wrap" gap={0.5} sx={{ mt: 0.5 }}>
                        {Array.from(new Set(form.fields.map(f => f.type))).map(type => (
                          <Chip
                            key={type}
                            label={type}
                            size="small"
                            variant="outlined"
                            sx={{ fontSize: '0.7rem', height: 20 }}
                          />
                        ))}
                      </Stack>
                    </Box>
                  </CardContent>

                  <CardActions sx={{ pt: 0, px: 2, pb: 2 }}>
                    <Button
                      size="small"
                      startIcon={<Preview />}
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePreviewForm(form);
                      }}
                      sx={{ mr: 1 }}
                    >
                      Preview
                    </Button>
                    <Button
                      size="small"
                      startIcon={<Edit />}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditForm(form);
                      }}
                    >
                      Edit
                    </Button>
                  </CardActions>
                </Card>
              </Fade>
            </Grid>
          );
        })}
      </Grid>

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem onClick={() => selectedForm && handlePreviewForm(selectedForm)}>
          <Preview sx={{ mr: 1 }} /> Preview
        </MenuItem>
        <MenuItem onClick={() => selectedForm && handleEditForm(selectedForm)}>
          <Edit sx={{ mr: 1 }} /> Edit
        </MenuItem>
        <MenuItem onClick={() => selectedForm && handleDuplicateForm(selectedForm)}>
          <FileCopy sx={{ mr: 1 }} /> Duplicate
        </MenuItem>
        <MenuItem
          onClick={() => selectedForm && handleDeleteClick(selectedForm)}
          sx={{ color: 'error.main' }}
        >
          <Delete sx={{ mr: 1 }} /> Delete
        </MenuItem>
      </Menu>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: 3, // 3 * 8px = 24px
          }
        }}
      >
        <DialogTitle>Delete Form</DialogTitle>
        <DialogContent>
          <Typography variant="body1">
            Are you sure you want to delete "{selectedForm?.name}"? This action cannot be undone.
          </Typography>
          {selectedForm && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              This form has {selectedForm.fields.length} fields and will be permanently removed.
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={confirmDelete}
            color="error"
            variant="contained"
          >
            Delete Form
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MyForms;