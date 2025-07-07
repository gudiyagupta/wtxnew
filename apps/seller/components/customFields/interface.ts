import { FieldInputProps, FormikProps } from 'formik';

export interface customInputProp {
  label?: string;
  name: string;
  value: string;
  placeHolder?: string;
  showLabel?: boolean;
  showError?: boolean;
  handleChange?: () => void;
  field: FieldInputProps<any>;
  form: FormikProps<any>;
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
  showSelect? : boolean;
  handleChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}

export interface CustomFileInputProps {
  label?: string;
  name: string;
  acceptance : string;
  showLabel?: boolean;
  showError?: boolean;
  field: FieldInputProps<any>;
  form: FormikProps<any>;
  handleChange?: () => void;
  handleUploadCSV?: (e:any) => void;
  setFieldValue: (field: string, value: any) => void;
}
