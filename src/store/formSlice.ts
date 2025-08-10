// src/store/formSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { FormSchema, FormField, FormState } from '../types/form.types';
import { v4 as uuidv4 } from 'uuid';

const initialState: FormState = {
  currentForm: null,
  savedForms: [],
  isEditing: false,
  previewData: {},
};

const formSlice = createSlice({
  name: 'form',
  initialState,
  reducers: {
    createNewForm: (state) => {
      state.currentForm = {
        id: uuidv4(),
        name: '',
        fields: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      state.isEditing = true;
      state.previewData = {};
    },

    updateFormName: (state, action: PayloadAction<string>) => {
      if (state.currentForm) {
        state.currentForm.name = action.payload;
        state.currentForm.updatedAt = new Date().toISOString();
      }
    },

    addField: (state, action: PayloadAction<FormField>) => {
      if (state.currentForm) {
        const newField = {
          ...action.payload,
          id: uuidv4(),
          order: state.currentForm.fields.length,
        };
        state.currentForm.fields.push(newField);
        state.currentForm.updatedAt = new Date().toISOString();
      }
    },

    updateField: (state, action: PayloadAction<{ fieldId: string; updates: Partial<FormField> }>) => {
      if (state.currentForm) {
        const fieldIndex = state.currentForm.fields.findIndex(f => f.id === action.payload.fieldId);
        if (fieldIndex !== -1) {
          state.currentForm.fields[fieldIndex] = {
            ...state.currentForm.fields[fieldIndex],
            ...action.payload.updates,
          };
          state.currentForm.updatedAt = new Date().toISOString();
        }
      }
    },

    deleteField: (state, action: PayloadAction<string>) => {
      if (state.currentForm) {
        state.currentForm.fields = state.currentForm.fields.filter(f => f.id !== action.payload);
        // Reorder remaining fields
        state.currentForm.fields.forEach((field, index) => {
          field.order = index;
        });
        state.currentForm.updatedAt = new Date().toISOString();
      }
    },

    reorderFields: (state, action: PayloadAction<{ dragIndex: number; hoverIndex: number }>) => {
      if (state.currentForm) {
        const { dragIndex, hoverIndex } = action.payload;
        const fields = [...state.currentForm.fields];
        const dragField = fields[dragIndex];
        
        fields.splice(dragIndex, 1);
        fields.splice(hoverIndex, 0, dragField);
        
        // Update order property
        fields.forEach((field, index) => {
          field.order = index;
        });
        
        state.currentForm.fields = fields;
        state.currentForm.updatedAt = new Date().toISOString();
      }
    },

    saveForm: (state) => {
      if (state.currentForm && state.currentForm.name.trim()) {
        const existingIndex = state.savedForms.findIndex(f => f.id === state.currentForm!.id);
        if (existingIndex !== -1) {
          state.savedForms[existingIndex] = { ...state.currentForm };
        } else {
          state.savedForms.push({ ...state.currentForm });
        }
        state.isEditing = false;
      }
    },

    loadForm: (state, action: PayloadAction<string>) => {
      const form = state.savedForms.find(f => f.id === action.payload);
      if (form) {
        state.currentForm = { ...form };
        state.isEditing = false;
        state.previewData = {};
      }
    },

    loadSavedForms: (state, action: PayloadAction<FormSchema[]>) => {
      state.savedForms = action.payload;
    },

    updatePreviewData: (state, action: PayloadAction<{ fieldId: string; value: any }>) => {
      state.previewData[action.payload.fieldId] = action.payload.value;
    },

    clearPreviewData: (state) => {
      state.previewData = {};
    },

    deleteForm: (state, action: PayloadAction<string>) => {
      state.savedForms = state.savedForms.filter(f => f.id !== action.payload);
      if (state.currentForm?.id === action.payload) {
        state.currentForm = null;
        state.isEditing = false;
        state.previewData = {};
      }
    },
  },
});

export const {
  createNewForm,
  updateFormName,
  addField,
  updateField,
  deleteField,
  reorderFields,
  saveForm,
  loadForm,
  loadSavedForms,
  updatePreviewData,
  clearPreviewData,
  deleteForm,
} = formSlice.actions;

export default formSlice.reducer;