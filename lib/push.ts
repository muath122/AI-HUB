import 'server-only';
import { sendNotification } from 'web-push';
import { privileged } from './auth';
import { announcementPush } from './push-contents';
import { allowedEndpoint } from './push-endpoint.mjs';

export function pushKey() {
  return process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.VAPID_PRIVATE_KEY && process.env.VAPID_SUBJECT
    ? process.env.VAPID_PUBLIC_KEY || null : null;
}

export async function notifyBuilders(title: string, body: string) {
  const admin = privileged();
  const publicKey = pushKey();
  if (!admin || !publicKey) return false;
  const { data, error } = await admin.from('push_subscriptions')
    .select('member_id,endpoint,p256dh,auth_secret,profiles!inner(active)')
    .eq('profiles.active', true);
  if (error) return false;
  const payload = JSON.stringify(announcementPush(title, body));
  const results = await Promise.allSettled(data.map(async (sub) => {
    if (!allowedEndpoint(sub.endpoint)) return;
    try {
      await sendNotification({
        endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth_secret },
      }, payload, {
        TTL: 3600, timeout: 4000, vapidDetails: {
          subject: process.env.VAPID_SUBJECT!, publicKey, privateKey: process.env.VAPID_PRIVATE_KEY!,
        },
      });
    } catch (error) {
      const code = (error as { statusCode?: number }).statusCode;
      if (code !== 404 && code !== 410) throw error;
      const { error: removalError } = await admin.from('push_subscriptions').delete()
        .eq('member_id', sub.member_id).eq('endpoint', sub.endpoint);
      if (removalError) throw removalError;
    }
  }));
  return results.every((result) => result.status === 'fulfilled');
}
