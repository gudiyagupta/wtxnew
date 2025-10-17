export interface OptionType {
  value: string;
  label: string;
}
export interface statusType {
  value: boolean;
  label: string;
}

interface PriceRange {
  min: number;
  max: number;
}

interface DateRange {
  startDate: string;
  endDate: string;
}

export interface RFQFilterProps {
  sort?: string;
  postedOn?: DateRange;
  type?: string;
  active?: boolean;
  updateType?: string;
  price?: PriceRange;
  minRating?: number;
  status?: string;
  createdFor?: string;
  rankSort?:boolean;
}
