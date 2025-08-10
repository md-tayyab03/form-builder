# Form Builder 

A dynamic form builder application built with React and TypeScript.

## Features

- Create forms with multiple field types (Text, Number, Select, Radio, Checkbox, Date, Textarea)
- Configure field validation and properties
- Create derived fields that calculate values from other fields
- Preview forms in real-time
- Save and manage forms locally

## Tech Stack

- React + TypeScript
- Material-UI (MUI)
- Redux Toolkit
- React Router
- localStorage

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm start
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Routes

- `/create` - Build new forms
- `/preview` - Test your current form
- `/myforms` - View saved forms

## Project Structure

```
src/
├── components/
│   ├── FormBuilder/
│   │   ├── FieldConfiguration.tsx    # Field configuration dialog
│   │   ├── FieldsList.tsx           # Field list management
│   │   └── ValidationRules.tsx       # Validation rules config
│   ├── FormPreview/
│   │   └── FormRenderer.tsx         # Form preview & validation
│   └── Layout/
│       └── Layout.tsx               # App layout & navigation
├── pages/
│   ├── CreateForm.tsx              # Form creation page
│   ├── PreviewForm.tsx            # Form testing page
│   └── MyForms.tsx                # Form management page
├── store/
│   ├── formSlice.ts               # Form state management
│   └── index.ts                   # Store configuration
├── types/
│   └── form.types.ts              # TypeScript interfaces
├── utils/
│   ├── localStorage.ts            # Form persistence
│   └── validation.ts              # Validation logic
├── App.tsx                        # Route configuration
└── index.tsx                      # App bootstrap

```
