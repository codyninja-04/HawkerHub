import webpush from 'web-push'

let configured = false

// Lazily configure VAPID so a missing key at import time does not crash the
// build. Throws only when a push is actually attempted without keys.
function ensureConfigured() {
  if (configured) return
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
  const privateKey = process.env.VAPID_PRIVATE_KEY
  if (!publicKey || !privateKey) {
    throw new Error('VAPID keys are not configured')
  }
  webpush.setVapidDetails('mailto:noreply@hawkerhub.sg', publicKey, privateKey)
  configured = true
}

export async function sendOrderReadyPush(
  subscription: webpush.PushSubscription,
  stallName: string,
  queueNumber: number
): Promise<void> {
  ensureConfigured()

  const payload = JSON.stringify({
    title: '🍜 Your order is ready!',
    body: `Queue #${queueNumber} at ${stallName} — come collect now!`,
    icon: '/icons/icon-192.png',
    badge: '/icons/badge-72.png',
    data: { type: 'order_ready' },
  })

  await webpush.sendNotification(subscription, payload)
}
