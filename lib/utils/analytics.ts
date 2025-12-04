import { supabase } from '../supabase';

export type DateRange = 'today' | 'week' | 'month' | 'year';

export async function getOrderStats(range: DateRange) {
  const now = new Date();
  let startDate = new Date();

  switch (range) {
    case 'today':
      startDate.setHours(0, 0, 0, 0);
      break;
    case 'week':
      startDate.setDate(now.getDate() - 7);
      break;
    case 'month':
      startDate.setMonth(now.getMonth() - 1);
      break;
    case 'year':
      startDate.setFullYear(now.getFullYear() - 1);
      break;
  }

  const { data: orders } = await supabase
    .from('orders')
    .select('*')
    .gte('created_at', startDate.toISOString());

  if (!orders) return { count: 0, revenue: 0, avgOrderValue: 0 };

  const completed = orders.filter((o) => o.status === 'LIVRE');
  const revenue = completed.reduce((sum, o) => sum + o.total, 0);

  return {
    count: orders.length,
    revenue: revenue / 100,
    avgOrderValue: completed.length > 0 ? revenue / completed.length / 100 : 0,
  };
}

export async function getOrdersByStatus() {
  const { data } = await supabase
    .from('orders')
    .select('status')
    .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

  const statusCounts: Record<string, number> = {};

  data?.forEach((order) => {
    statusCounts[order.status] = (statusCounts[order.status] || 0) + 1;
  });

  return statusCounts;
}

export async function getCancellationStats() {
  const { data } = await supabase
    .from('cancellations')
    .select('*, orders!inner(order_number, customer_name, total, created_at)')
    .order('created_at', { ascending: false })
    .limit(100);

  const reasonCounts: Record<string, number> = {};

  data?.forEach((cancellation) => {
    reasonCounts[cancellation.reason_category] = (reasonCounts[cancellation.reason_category] || 0) + 1;
  });

  return { cancellations: data || [], reasonCounts };
}

export async function getPreparationTimes() {
  const { data: logs } = await supabase
    .from('status_logs')
    .select('*')
    .in('to_status', ['PRET_A_ENVOYER', 'LIVRE'])
    .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
    .order('created_at', { ascending: false })
    .limit(100);

  if (!logs || logs.length === 0) return { avgPreparationTime: 0, avgDeliveryTime: 0 };

  const { data: orders } = await supabase
    .from('orders')
    .select('id, created_at')
    .in('id', logs.map((l) => l.order_id));

  const orderMap = new Map(orders?.map((o) => [o.id, o.created_at]));

  const preparationTimes: number[] = [];
  const deliveryTimes: number[] = [];

  logs.forEach((log) => {
    const orderCreated = orderMap.get(log.order_id);
    if (!orderCreated) return;

    const logTime = new Date(log.created_at).getTime();
    const createdTime = new Date(orderCreated).getTime();
    const diffMinutes = (logTime - createdTime) / 60000;

    if (log.to_status === 'PRET_A_ENVOYER') {
      preparationTimes.push(diffMinutes);
    } else if (log.to_status === 'LIVRE') {
      deliveryTimes.push(diffMinutes);
    }
  });

  const avgPrep = preparationTimes.length > 0
    ? preparationTimes.reduce((a, b) => a + b, 0) / preparationTimes.length
    : 0;

  const avgDel = deliveryTimes.length > 0
    ? deliveryTimes.reduce((a, b) => a + b, 0) / deliveryTimes.length
    : 0;

  return {
    avgPreparationTime: Math.round(avgPrep),
    avgDeliveryTime: Math.round(avgDel),
  };
}

export async function getBestsellers() {
  const { data: items } = await supabase
    .from('order_items')
    .select('product_id, quantity, products!inner(name_json, category_id, categories!inner(name_json))')
    .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

  const productMap = new Map<string, { name: string; category: string; quantity: number }>();

  items?.forEach((item: any) => {
    const productId = item.product_id;
    const existing = productMap.get(productId);

    if (existing) {
      existing.quantity += item.quantity;
    } else {
      productMap.set(productId, {
        name: item.products.name_json.fr,
        category: item.products.categories.name_json.fr,
        quantity: item.quantity,
      });
    }
  });

  return Array.from(productMap.values())
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 10);
}

export async function getPeakHours() {
  const { data: orders } = await supabase
    .from('orders')
    .select('created_at')
    .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

  const hourCounts: Record<number, number> = {};

  orders?.forEach((order) => {
    const hour = new Date(order.created_at).getHours();
    hourCounts[hour] = (hourCounts[hour] || 0) + 1;
  });

  return hourCounts;
}

export async function exportOrdersToCSV(startDate: Date, endDate: Date) {
  const { data: orders } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (
        quantity,
        unit_price,
        products (name_json)
      )
    `)
    .gte('created_at', startDate.toISOString())
    .lte('created_at', endDate.toISOString())
    .order('created_at', { ascending: false });

  if (!orders) return '';

  const rows = orders.map((order: any) => {
    const items = order.order_items
      .map((item: any) => `${item.products.name_json.fr} x${item.quantity}`)
      .join(' | ');

    return [
      order.order_number,
      new Date(order.created_at).toLocaleString('fr-FR'),
      order.customer_name,
      order.customer_phone,
      order.delivery_type,
      order.status,
      order.payment_status,
      (order.total / 100).toFixed(2),
      items,
      order.notes || '',
    ].join(',');
  });

  const headers = [
    'Order Number',
    'Date',
    'Customer',
    'Phone',
    'Type',
    'Status',
    'Payment',
    'Total (MAD)',
    'Items',
    'Notes',
  ].join(',');

  return headers + '\n' + rows.join('\n');
}
