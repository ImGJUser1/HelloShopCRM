export const createWhatsAppIntent = (phone, message) => {
  const encodedMessage = encodeURIComponent(message);
  // Phone should be in international format without +
  const phoneNumber = phone.replace(/\D/g, '');
  return `whatsapp://send?phone=${phoneNumber}&text=${encodedMessage}`;
};
