'use client';
// third party
import React, { useState, useEffect } from 'react';
import { Field, FormikProps } from 'formik';
// custom
import DynamicInput, { DynamicInputProps } from './DynamicInput';
import DynamicSelect, { DynamicSelectProps, SelectOption } from './DynamicSelect';
import DynamicTextarea, { DynamicTextareaProps } from './DynamicTextarea';

// Base field config that's common to all field types
interface BaseFieldConfig {
  name: string;
  fieldType?: 'input' | 'select' | 'textarea';
  customRender?: (field: any, form: FormikProps<any>) => React.ReactNode;
}

// Input field config
interface InputFieldConfig extends BaseFieldConfig, Omit<DynamicInputProps, 'field' | 'form' | 'name' | 'passwordVisible' | 'onPasswordToggle'> {
  fieldType?: 'input';
}

// Select field config
interface SelectFieldConfig extends BaseFieldConfig, Omit<DynamicSelectProps, 'field' | 'form' | 'name'> {
  fieldType: 'select';
  options: SelectOption[];
}

// Textarea field config
interface TextareaFieldConfig extends BaseFieldConfig, Omit<DynamicTextareaProps, 'field' | 'form' | 'name'> {
  fieldType: 'textarea';
}

export type FieldConfig = InputFieldConfig | SelectFieldConfig | TextareaFieldConfig;

export interface DynamicFormFieldsProps {
  fields: FieldConfig[];
  form?: FormikProps<any>;
  containerClassName?: string;
  fieldSpacing?: string; // e.g., "gap-3", "gap-4", "mb-3"
  layout?: 'vertical' | 'horizontal' | 'grid';
  columns?: number; // For grid layout
  disabled?: boolean; // Global disabled state for all fields
}

/**
 * DynamicFormFields - Renders multiple input fields from configuration
 * Automatically handles password visibility state for password fields
 * 
 * @example
 * const fields = [
 *   { name: 'email', label: 'Email', type: 'email', isRequired: true, showLabel: false },
 *   { name: 'password', label: 'Password', type: 'password', isRequired: true, showLabel: false, showPasswordToggle: true },
 * ];
 * 
 * <DynamicFormFields fields={fields} fieldSpacing="gap-3" />
 */
const DynamicFormFields: React.FC<DynamicFormFieldsProps> = ({
  fields,
  form,
  containerClassName = '',
  fieldSpacing = 'gap-3',
  layout = 'vertical',
  columns = 2,
  disabled = false,
}) => {
  // Manage password visibility state for all password fields
  const [passwordVisibility, setPasswordVisibility] = useState<Record<string, boolean>>({});

  // Initialize password visibility state
  useEffect(() => {
    const initialVisibility: Record<string, boolean> = {};
    fields.forEach(field => {
      if (field.type === 'password' && field.showPasswordToggle) {
        initialVisibility[field.name] = false;
      }
    });
    setPasswordVisibility(initialVisibility);
  }, [fields]);

  // Handle password toggle
  const handlePasswordToggle = (fieldName: string, visible: boolean) => {
    setPasswordVisibility(prev => ({
      ...prev,
      [fieldName]: visible
    }));
  };

  // Determine container class based on layout
  const getContainerClass = () => {
    const baseClass = containerClassName || '';
    
    switch (layout) {
      case 'horizontal':
        return `d-flex flex-row ${fieldSpacing} ${baseClass}`.trim();
      case 'grid':
        return `row ${fieldSpacing} ${baseClass}`.trim();
      case 'vertical':
      default:
        return `d-flex flex-column ${fieldSpacing} ${baseClass}`.trim();
    }
  };

  // Determine field wrapper class for grid layout
  const getFieldWrapperClass = (index: number) => {
    if (layout === 'grid') {
      const colClass = `col-${12 / columns}`;
      return colClass;
    }
    return '';
  };

  return (
    <div className={getContainerClass()}>
      {fields.map((fieldConfig, index) => {
        const {
          name,
          customRender,
          disabled: fieldDisabled,
          ...inputProps
        } = fieldConfig;

        // Merge global disabled with field-specific disabled
        const isDisabled = disabled || fieldDisabled;

        // If custom render function is provided, use it
        if (customRender) {
          return (
            <Field key={name} name={name}>
              {({ field, form: formikForm }: any) => {
                const formToUse = form || formikForm;
                return (
                  <div key={name} className={getFieldWrapperClass(index)}>
                    {customRender(field, formToUse)}
                  </div>
                );
              }}
            </Field>
          );
        }

        // Determine field type and render accordingly
        const fieldType = (fieldConfig as any).fieldType || 'input';

        if (fieldType === 'select') {
          const { options, ...selectProps } = inputProps as any;
          return (
            <Field
              key={name}
              name={name}
              component={DynamicSelect}
              disabled={isDisabled}
              options={options || []}
              {...selectProps}
            />
          );
        }

        if (fieldType === 'textarea') {
          return (
            <Field
              key={name}
              name={name}
              component={DynamicTextarea}
              disabled={isDisabled}
              {...inputProps}
            />
          );
        }

        // Add password visibility props if it's a password field
        const passwordProps = (inputProps as any).type === 'password' && (inputProps as any).showPasswordToggle
          ? {
              passwordVisible: passwordVisibility[name] || false,
              onPasswordToggle: (visible: boolean) => handlePasswordToggle(name, visible),
            }
          : {};

        // Default: render DynamicInput
        return (
          <Field
            key={name}
            name={name}
            component={DynamicInput}
            disabled={isDisabled}
            {...inputProps}
            {...passwordProps}
          />
        );
      })}
    </div>
  );
};

export default DynamicFormFields;

