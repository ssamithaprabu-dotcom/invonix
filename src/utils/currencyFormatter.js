export const formatINR = (amount) => {
  if (amount === undefined || amount === null) return '₹0.00';
  const numericAmount = Number(amount);
  if (isNaN(numericAmount)) return '₹0.00';
  
  return numericAmount.toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};
