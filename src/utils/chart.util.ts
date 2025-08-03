export const isMultiSeriesChart = (data: any[]): boolean => {
  return Array.isArray(data[0][1]);
};
