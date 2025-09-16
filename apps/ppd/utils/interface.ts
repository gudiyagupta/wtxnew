export interface CountryOption {
  label: string;
  value: string;
  iso2: string;
  iso3: string;
  states: StateOption[];
}

export interface StateOption {
  label: string;
  value: string;
  state_code: string;
}
export interface CityOption {
  label: string;
  value: string;
}
