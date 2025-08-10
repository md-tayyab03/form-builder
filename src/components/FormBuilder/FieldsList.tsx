import React from 'react';
import {
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Typography,
  Box,
  Chip,
  Stack,
  Tooltip,
  Divider,
} from '@mui/material';
import {
  Edit,
  Delete,
  DragHandle,
  TextFields,
  Numbers,
  Notes,
  ArrowDropDownCircle,
  RadioButtonChecked,
  CheckBox,
  DateRange,
  Functions,
} from '@mui/icons-material';
import { FormField } from '../../types/form.types';

interface FieldsListProps {
  fields: FormField[];
  onEdit: (field: FormField) => void;
  onDelete: (fieldId: string) => void;
  onReorder: (dragIndex: number, hoverIndex: number) => void;
}

const getFieldIcon = (type: FormField['type']) => {
  switch (type) {
    case 'text': return <TextFields />;
    case 'number': return <Numbers />;
    case 'textarea': return <Notes />;
    case 'select': return <ArrowDropDownCircle />;
    case 'radio': return <RadioButtonChecked />;
    case 'checkbox': return <CheckBox />;
    case 'date': return <DateRange />;
    default: return <TextFields />;
  }
};

const getFieldTypeColor = (type: FormField['type']) => {
  switch (type) {
    case 'text': return 'primary';
    case 'number': return 'secondary';
    case 'textarea': return 'info';
    case 'select': return 'success';
    case 'radio': return 'warning';
    case 'checkbox': return 'error';
    case 'date': return 'default';
    default: return 'primary';
  }
};

const FieldsList: React.FC<FieldsListProps> = ({
  fields,
  onEdit,
  onDelete,
  onReorder,
}) => {
  const [draggedItem, setDraggedItem] = React.useState<number | null>(null);

  const handleDragStart = (index: number) => {
    setDraggedItem(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedItem !== null && draggedItem !== index) {
      onReorder(draggedItem, index);
      setDraggedItem(index);
    }
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
  };

  if (fields.length === 0) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center', bgcolor: 'rgba(25, 118, 210, 0.05)', borderRadius: 3 }}>
        <Typography variant="h6" color="text.secondary" gutterBottom>
          No fields added yet
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Click "Add Field" to start building your form
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper sx={{ bgcolor: 'background.paper', borderRadius: 2, boxShadow: 3 }}>
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          Form Fields ({fields.length})
        </Typography>
      </Box>
      
      <List disablePadding>
        {fields.map((field, index) => (
          <React.Fragment key={field.id}>
            <ListItem
              draggable
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
              sx={{
                cursor: 'grab',
                '&:hover': {
                  bgcolor: 'rgba(25, 118, 210, 0.08)',
                },
                bgcolor: draggedItem === index ? 'rgba(25, 118, 210, 0.12)' : 'transparent',
                transition: 'background-color 0.2s',
              }}
            >
              <Box sx={{ mr: 1, color: 'text.secondary' }}>
                <DragHandle />
              </Box>
              
              <Box sx={{ mr: 2, color: `${getFieldTypeColor(field.type)}.main` }}>
                {getFieldIcon(field.type)}
              </Box>

              <ListItemText
                primary={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                    <Typography variant="subtitle1" fontWeight="medium">
                      {field.label}
                    </Typography>
                    {field.required && (
                      <Chip label="Required" size="small" color="error" variant="outlined" />
                    )}
                    {field.isDerived && (
                      <Tooltip title="This field's value is calculated from other fields">
                        <Chip 
                          icon={<Functions />} 
                          label="Derived" 
                          size="small" 
                          color="info" 
                          variant="outlined" 
                        />
                      </Tooltip>
                    )}
                  </Box>
                }
                secondary={
                  <Stack spacing={1}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Chip 
                        label={field.type.toUpperCase()} 
                        size="small" 
                        color={getFieldTypeColor(field.type) as any}
                        variant="filled"
                      />
                      {field.defaultValue && (
                        <Typography variant="caption" color="text.secondary">
                          Default: {String(field.defaultValue)}
                        </Typography>
                      )}
                    </Box>
                    
                    {field.validationRules.length > 0 && (
                      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                        {field.validationRules.map((rule, ruleIndex) => (
                          <Chip
                            key={ruleIndex}
                            label={rule.type}
                            size="small"
                            variant="outlined"
                            color="default"
                          />
                        ))}
                      </Box>
                    )}

                    {field.options && field.options.length > 0 && (
                      <Typography variant="caption" color="text.secondary">
                        Options: {field.options.map(opt => opt.label).join(', ')}
                      </Typography>
                    )}

                    {field.isDerived && field.derivedConfig && (
                      <Typography variant="caption" color="info.main">
                        Formula: {field.derivedConfig.formula} | Parents: {field.derivedConfig.parentFields.length}
                      </Typography>
                    )}
                  </Stack>
                }
              />

              <ListItemSecondaryAction>
                <Stack direction="row" spacing={1}>
                  <Tooltip title="Edit Field">
                    <IconButton
                      edge="end"
                      onClick={() => onEdit(field)}
                      size="small"
                      color="primary"
                    >
                      <Edit />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete Field">
                    <IconButton
                      edge="end"
                      onClick={() => onDelete(field.id)}
                      size="small"
                      color="error"
                    >
                      <Delete />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </ListItemSecondaryAction>
            </ListItem>
            {index < fields.length - 1 && <Divider />}
          </React.Fragment>
        ))}
      </List>
    </Paper>
  );
};

export default FieldsList;