const WHATSAPP_NUMBER = '919999999999';

export function getWhatsAppLink(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function getHelpLink(): string {
  return getWhatsAppLink('Namaste 🙏 I need help with my astrology consultation on Jyotish Dham');
}

export function getBookingConfirmationLink(bookingId: string, astrologer: string): string {
  return getWhatsAppLink(
    `Namaste 🙏 I just booked a consultation (${bookingId}) with ${astrologer} on Jyotish Dham. Awaiting confirmation.`
  );
}

export function generateBookingId(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = String(Math.floor(Math.random() * 999) + 1).padStart(3, '0');
  return `JD-${yy}${mm}${dd}-${rand}`;
}

export function generateUPIString(amount: number, bookingId: string): string {
  const upiId = 'yourupi@okicici';
  const name = 'JYOTISH DHAM';
  return `upi://pay?pa=${upiId}&pn=${encodeURIComponent(name)}&am=${amount}&cu=INR&tn=Booking${bookingId}`;
}
