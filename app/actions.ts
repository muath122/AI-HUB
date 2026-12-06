'use server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { auth, demoEnabled, member, privileged } from '../lib/auth';
import { asLocale, type Message } from '../lib/i18n';
import { notifyBuilders } from '../lib/push';
import { allowedEndpoint } from '../lib/push-endpoint.mjs';

const field = (form: FormData, name: string) => String(form.get(name) ?? '').trim();
const emailAddress = (form: FormData) => {
  const email = field(form, 'email').toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
};
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export type FormState = { message?: Message; email?: string; ok?: boolean };

export async function sendCode(_: FormState, form: FormData): Promise<FormState> {
  const client = await auth(true);
  const email = emailAddress(form);
  if (!email) return { message: 'invalid' };
  if (!client) return { message: 'error' };
  await client.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
  return { email, message: 'sent', ok: true };
}

export async function verifyCode(_: FormState, form: FormData): Promise<FormState> {
  const client = await auth(true);
  const email = emailAddress(form);
  const token = field(form, 'code');
  if (!client || !email || !/^\d{6,8}$/.test(token)) return { message: 'invalid' };
  const { error } = await client.auth.verifyOtp({ type: 'email', token, email });
  if (error) return { message: 'invalid' };
  if (await member(true)) redirect('/builders');
  await client.auth.signOut();
  return { message: 'error' };
}

export async function accept(_: FormState, form: FormData): Promise<FormState> {
  const client = await auth(true);
  const token_hash = field(form, 'token_hash');
  if (!client || !/^[a-z0-9_-]{24,160}$/i.test(token_hash)) return { message: 'invalidLink' };
  const { error } = await client.auth.verifyOtp({ type: 'invite', token_hash });
  if (!error && await member(true)) redirect('/builders');
  if (!error) await client.auth.signOut();
  return { message: 'invalidLink' };
}

export async function setLocale(form: FormData) {
  (await cookies()).set('ai_hub_locale', asLocale(field(form, 'locale')), { sameSite: 'lax', path: '/' });
  revalidatePath('/', 'layout');
}

export async function openDemo() {
  if (!demoEnabled()) redirect('/builders');
  (await cookies()).set('ai_hub_demo', '1', { sameSite: 'lax', httpOnly: true, path: '/' });
  redirect('/builders');
}

export async function signOut() {
  const client = await auth(true);
  if (client) await client.auth.signOut({ scope: 'local' });
  (await cookies()).delete('ai_hub_demo');
  redirect('/builders');
}

export async function sendInvite(_: FormState, form: FormData): Promise<FormState> {
  const session = await member(true);
  const admin = privileged();
  const email = emailAddress(form);
  const origin = process.env.APP_ORIGIN;
  if (!email) return { message: 'invalid' };
  if (!session || session.profile.role !== 'admin' || !admin || !origin) return { message: 'error' };
  const { data, error } = await admin.rpc('start_builder_invite', { inviter: session.user.id });
  if (error || !data) return { message: 'error' };
  const invite = await admin.auth.admin.inviteUserByEmail(email, {
    redirectTo: new URL('/accept', origin).href,
  });
  if (invite.error || !invite.data.user) return { message: 'error' };
  const grant = await admin.rpc('complete_builder_invite', {
    inviter: session.user.id, invitee: invite.data.user.id,
  });
  if (grant.error) return { message: 'error' };
  revalidatePath('/builders');
  return { message: 'invited', ok: true };
}

export async function publish(_: FormState, form: FormData): Promise<FormState> {
  const session = await member(true);
  if (session?.profile.role !== 'admin') return { message: 'error' };
  const title = field(form, 'title');
  const body = field(form, 'body');
  if (!title || title.length > 100 || !body || body.length > 2000) return { message: 'invalid' };
  const { error } = await session.client.from('announcements').insert({ title, body });
  if (error) return { message: 'error' };
  const sendPush = form.get('push') === 'on';
  const sent = !sendPush || await notifyBuilders(title, body);
  revalidatePath('/builders');
  return { message: sent ? 'published' : 'partial', ok: true };
}

export async function readAnnouncement(form: FormData) {
  const session = await member(true);
  const id = field(form, 'id');
  if (!session || !uuid.test(id)) return;
  await session.client.from('announcement_reads').upsert(
    { announcement_id: id }, { onConflict: 'member_id,announcement_id', ignoreDuplicates: true },
  );
  revalidatePath('/builders');
}

export async function updateProfile(_: FormState, form: FormData): Promise<FormState> {
  const session = await member(true);
  if (!session) return { message: 'error' };
  const display_name = field(form, 'name');
  if (!display_name || display_name.length > 80) return { message: 'invalid' };
  const { error } = await session.client.from('profiles').update({ display_name }).eq('id', session.user.id);
  if (error) return { message: 'error' };
  revalidatePath('/builders');
  return { message: 'saved', ok: true };
}

export async function savePush(sub: { endpoint: string; p256dh: string; auth_secret: string }, remove: boolean) {
  const session = await member(true);
  if (!session || typeof sub?.endpoint !== 'string' || !allowedEndpoint(sub.endpoint)) return false;
  if (remove) {
    const { error } = await session.client.from('push_subscriptions').delete()
      .eq('member_id', session.user.id).eq('endpoint', sub.endpoint);
    return !error;
  }
  if (!/^[\w-]{87}$/.test(sub.p256dh) || !/^[\w-]{22}$/.test(sub.auth_secret)) return false;
  const { error } = await session.client.from('push_subscriptions').upsert(
    { member_id: session.user.id, endpoint: sub.endpoint, p256dh: sub.p256dh, auth_secret: sub.auth_secret },
    { onConflict: 'member_id,endpoint' },
  );
  return !error;
}

export async function addSkillDomain(_: FormState, form: FormData): Promise<FormState> {
  const session = await member(true);
  if (session?.profile.role !== 'admin') return { message: 'error' };
  const name = field(form, 'name');
  if (!name || name.length > 80) return { message: 'invalid' };
  const { error } = await session.client.from('skill_domains').insert({ name });
  if (error) return { message: error.code === '23505' ? 'duplicateDomain' : 'error' };
  revalidatePath('/builders');
  return { message: 'saved', ok: true };
}

export async function setSkillLevel(_: FormState, form: FormData): Promise<FormState> {
  const session = await member(true);
  if (session?.profile.role !== 'admin') return { message: 'error' };
  const builder_id = field(form, 'builder');
  const domain_id = field(form, 'domain');
  const level = Number(field(form, 'level'));
  if (!uuid.test(builder_id) || !uuid.test(domain_id) || ![1, 2, 3, 4].includes(level)) return { message: 'invalid' };
  const { error } = await session.client.from('skill_progress').upsert({ builder_id, domain_id, level });
  if (error) return { message: 'error' };
  revalidatePath('/builders');
  return { message: 'saved', ok: true };
}

export async function assignMentor(_: FormState, form: FormData): Promise<FormState> {
  const session = await member(true);
  if (session?.profile.role !== 'admin') return { message: 'error' };
  const builder_id = field(form, 'builder');
  const mentor_id = field(form, 'mentor');
  if (!uuid.test(builder_id) || (mentor_id && !uuid.test(mentor_id))) return { message: 'invalid' };
  const table = session.client.from('mentor_assignments');
  const { error } = mentor_id ? await table.upsert({ builder_id, mentor_id }) : await table.delete().eq('builder_id', builder_id);
  if (error) return { message: 'error' };
  revalidatePath('/builders');
  return { message: 'saved', ok: true };
}

export async function addMentorUpdate(_: FormState, form: FormData): Promise<FormState> {
  const session = await member(true);
  if (session?.profile.role !== 'admin') return { message: 'error' };
  const builder_id = field(form, 'builder');
  const body = field(form, 'body');
  if (!uuid.test(builder_id) || !body || body.length > 1000) return { message: 'invalid' };
  const { error } = await session.client.from('mentor_updates').insert({ builder_id, body });
  if (error) return { message: 'error' };
  revalidatePath('/builders');
  return { message: 'saved', ok: true };
}

export async function promoteMember(_: FormState, form: FormData): Promise<FormState> {
  const session = await member(true);
  if (session?.profile.role !== 'admin') return { message: 'error' };
  const member_to_promote = field(form, 'member');
  if (!uuid.test(member_to_promote) || form.get('confirm') !== 'on') return { message: 'invalid' };
  const { data, error } = await session.client.rpc('admin_promote_member', { member_to_promote });
  if (error) return { message: 'error' };
  if (!data) return { message: 'promotionUnavailable' };
  revalidatePath('/builders');
  return { message: 'promoted', ok: true };
}

export async function deleteAnnouncement(_: FormState, form: FormData): Promise<FormState> {
  const session = await member(true);
  if (session?.profile.role !== 'admin') return { message: 'error' };
  const announcement_to_remove = field(form, 'id');
  if (!uuid.test(announcement_to_remove) || form.get('confirm') !== 'on') return { message: 'invalid' };
  const { error } = await session.client.rpc('admin_remove_announcement', { announcement_to_remove });
  if (error) return { message: 'error' };
  revalidatePath('/builders');
  return { message: 'saved', ok: true };
}

export async function saveSelfAssessment(_: FormState, form: FormData): Promise<FormState> {
  const session = await member(true);
  if (!session) return { message: 'error' };
  const domain_id = field(form, 'domain');
  const level = Number(field(form, 'level'));
  if (!uuid.test(domain_id) || ![1, 2, 3, 4].includes(level)) return { message: 'invalid' };
  const { error } = await session.client.from('builder_self_assessments')
    .upsert({ builder_id: session.user.id, domain_id, level });
  if (error) return { message: 'error' };
  revalidatePath('/builders');
  return { message: 'saved', ok: true };
}
