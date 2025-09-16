import { FieldInputProps, FieldProps, FormikProps } from 'formik';

export interface customInputProp {
  label?: string;
  name: string;
  value: string;
  placeHolder?: string;
  inputClassName?: string;
  showLabel?: boolean;
  showError?: boolean;
  showInputBelow?: boolean;
  isRequired?: boolean;
  handleChange?: () => void;
  field: FieldInputProps<any>;
  form: FormikProps<any>;
  innerRef?: React.Ref<HTMLInputElement>;
  icon?: React.ReactNode;
}

export interface CustomDropdownProps {
  label?: string;
  name: string;
  value: string;
  options: { id: number; name: string }[];
  placeHolder?: string;
  field: any;
  form: { touched: any; errors: any };
  showLabel?: boolean;
  showError?: boolean;
  isRequired?: boolean;
  showSelect?: boolean;
  showInputBelow?: boolean;
  icon?: React.ReactNode;
  handleChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}

export interface CustomFileInputProps {
  label?: string;
  name: string;
  acceptance: string;
  showLabel?: boolean;
  showError?: boolean;
  field: FieldInputProps<any>;
  form: FormikProps<any>;
  handleChange?: () => void;
  handleUploadCSV?: (e: any) => void;
  icon?: React.ReactNode;
  setFieldValue: (field: string, value: any) => void;
}

export interface CustomFileUploaderProps extends FieldProps {
  label: string;
  accept?: string;
  placeholder?: string;
  isRequired?: boolean;
  multiple?: boolean;
  maxFiles?: number;
  maxSizeMB?: number;
  text?: string;
  btnName?: string;
  icon?: React.ReactNode;
  customLogoClass?: string;
}
