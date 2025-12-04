import { Order, OrderItem, Product } from '../supabase';

export function generateWhatsAppLink(
  phoneNumber: string,
  message: string
): string {
  const cleanPhone = phoneNumber.replace(/[^0-9+]/g, '');
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
}

export function generateCustomerConfirmationMessage(
  orderNumber: string,
  customerName: string
): string {
  return `Bonjour ${customerName},\n\nMerci pour votre commande chez Suja ! 🎉\n\nVotre numéro de commande: ${orderNumber}\n\nVotre commande est en cours de préparation. Nous vous contacterons bientôt.\n\nÀ bientôt ! 🍽️\n- L'équipe Suja`;
}

export function generatePreparationStartedMessage(
  orderNumber: string,
  customerName: string
): string {
  return `Bonjour ${customerName},\n\nBonne nouvelle ! 👨‍🍳\n\nVotre commande #${orderNumber} est maintenant en cours de préparation.\n\nNous vous tiendrons informé quand elle sera prête.\n\nMerci de votre patience !\n- L'équipe Suja 🍽️`;
}

export function generateCourierAssignmentMessage(
  order: Order,
  items: Array<{ product: Product; quantity: number }>,
  courierName: string
): string {
  const itemsList = items
    .map((item) => `• ${item.product.name_json.fr} × ${item.quantity}`)
    .join('\n');

  const deliveryType = order.delivery_type === 'delivery' ? '🚗 Livraison' : '🏪 À emporter';
  const paymentInfo = order.payment_status === 'PENDING'
    ? `💰 À encaisser: ${(order.total / 100).toFixed(2)} MAD`
    : '✅ Payé';

  let message = `🔔 *Nouvelle livraison assignée*\n\n`;
  message += `📋 Commande: #${order.order_number}\n`;
  message += `${deliveryType}\n\n`;
  message += `👤 Client: ${order.customer_name}\n`;
  message += `📞 Tél: ${order.customer_phone}\n\n`;

  if (order.address) {
    message += `📍 Adresse:\n${order.address}\n\n`;
  }

  if (order.maps_url) {
    message += `🗺️ Navigation:\n${order.maps_url}\n\n`;
  }

  message += `📦 Articles:\n${itemsList}\n\n`;
  message += `${paymentInfo}\n\n`;

  if (order.notes) {
    message += `📝 Notes: ${order.notes}\n\n`;
  }

  message += `Bonne livraison ${courierName} ! 🚀`;

  return message;
}

export function generateKitchenTicketMessage(
  order: Order,
  items: Array<{ product: Product; quantity: number }>
): string {
  const itemsList = items
    .map((item) => `${item.quantity}x ${item.product.name_json.fr}`)
    .join('\n');

  const deliveryType = order.delivery_type === 'delivery' ? 'LIVRAISON' : 'À EMPORTER';

  let message = `━━━━━━━━━━━━━━━━━━━━\n`;
  message += `COMMANDE #${order.order_number}\n`;
  message += `${deliveryType}\n`;
  message += `━━━━━━━━━━━━━━━━━━━━\n\n`;
  message += `${itemsList}\n\n`;

  if (order.notes) {
    message += `NOTES: ${order.notes}\n\n`;
  }

  message += `━━━━━━━━━━━━━━━━━━━━\n`;
  message += `${new Date().toLocaleString('fr-FR')}\n`;

  return message;
}

export function generateReservationConfirmationMessage(
  customerName: string,
  date: string,
  time: string,
  guests: number
): string {
  return `Bonjour ${customerName},\n\nNous avons le plaisir de confirmer votre réservation chez Suja ! ✨\n\n📅 Date: ${date}\n🕐 Heure: ${time}\n👥 Nombre de personnes: ${guests}\n\nNous vous attendons avec impatience !\n\nEn cas de changement, merci de nous contacter.\n\nÀ bientôt ! 🍽️\n- L'équipe Suja`;
}
