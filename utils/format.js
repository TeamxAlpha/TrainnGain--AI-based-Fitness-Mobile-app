// Exercise names are stored in capitals: "WIDE ARM PUSH-UPS" becomes "Wide arm push-ups".
export const sentenceCase = (text = "") => text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();

export const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;
