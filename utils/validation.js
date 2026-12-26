export const isEmail = (text) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text.trim());

export const isBetween = (text, min, max) => {
  const value = Number(text);
  return text.trim() !== "" && value >= min && value <= max;
};
