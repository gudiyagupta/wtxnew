import { FieldInputProps, FieldProps, FormikProps } from 'formik';

export interface customInputProp {
  label?: string;
  name: string;
  value: string;
  placeHolder?: string;
  inputClassName?: string;
  className?: string;
  showLabel?: boolean;
  showError?: boolean;
  showInputBelow?: boolean;
  isRequired?: boolean;
  handleChange?: () => void;
  style?: React.CSSProperties;
  rows?: number;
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
  handleChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  icon?: React.ReactNode;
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
  setFieldValue: (field: string, value: any) => void;
  icon?: React.ReactNode;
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
  customLogoClass?: string;
  icon?: React.ReactNode;
}
