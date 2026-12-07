// Messaging only: does not cache pages, assets or authenticated data.
self.addEventListener('push', event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { return; }
  event.waitUntil(self.registration.showNotification(data.title || 'Omni Vendas', {
    body: data.body || 'Novo pedido recebido', tag: data.tag || 'omni-orders',
    data: { url: '/dashboard?tab=orders' },
  }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = new URL('/dashboard?tab=orders', self.location.origin).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const existing = windows.find(client => new URL(client.url).origin === self.location.origin);
    if (existing) { await existing.navigate(target); return existing.focus(); }
    return self.clients.openWindow(target);
  })());
});