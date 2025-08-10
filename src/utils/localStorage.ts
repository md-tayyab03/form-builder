import { FormSchema } from '../types/form.types';

const FORMS_STORAGE_KEY = 'upliance_forms';

export const saveFormToStorage = (form: FormSchema): void => {
  try {
    const existingForms = getFormsFromStorage();
    const updatedForms = existingForms.filter(f => f.id !== form.id);
    updatedForms.push(form);
    localStorage.setItem(FORMS_STORAGE_KEY, JSON.stringify(updatedForms));
  } catch (error) {
    console.error('Error saving form to localStorage:', error);
  }
};

export const getFormsFromStorage = (): FormSchema[] => {
  try {
    const formsJson = localStorage.getItem(FORMS_STORAGE_KEY);
    return formsJson ? JSON.parse(formsJson) : [];
  } catch (error) {
    console.error('Error reading forms from localStorage:', error);
    return [];
  }
};

export const deleteFormFromStorage = (formId: string): FormSchema[] => {
  try {
    const existingForms = getFormsFromStorage();
    const updatedForms = existingForms.filter(f => f.id !== formId);
    localStorage.setItem(FORMS_STORAGE_KEY, JSON.stringify(updatedForms));
    return updatedForms; // ✅ return updated list
  } catch (error) {
    console.error('Error deleting form from localStorage:', error);
    return getFormsFromStorage(); // fallback
  }
};


export const clearAllForms = (): void => {
  try {
    localStorage.removeItem(FORMS_STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing forms from localStorage:', error);
  }
};