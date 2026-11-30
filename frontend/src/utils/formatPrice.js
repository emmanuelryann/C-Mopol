/**
 * Format a numeric amount with thousand-separator commas (e.g. 1500 -> "1,500", 2500.5 -> "2,500.50").
 */
export const formatPrice = (amount) => {
  const num = Number(amount);
  if (Number.isNaN(num)) return '0';
  return num.toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(num) ? 0 : 2,
    maximumFractionDigits: 2,
  });
};

export default formatPrice;
