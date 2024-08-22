import moment from "moment";

export const formatDate = (dateValue: any, format?: any) => {
    const dateFormat = format ? format : 'MM/DD/YYYY, HH:mm';
    return dateValue ? moment(dateValue).format(dateFormat) : 'N/A';
  };
  