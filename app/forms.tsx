'use client';

import { useActionState, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Bell, Mail, Download, KeyRound } from 'lucide-react';
import { deleteAnnouncement, saveSelfAssessment, promoteMember, addSkillDomain, setSkillLevel, assignMentor, addMentorUpdate, accept, savePush, sendCode, sendInvite, verifyCode, publish, updateProfile, type FormState } from './actions';
import { copy, type Locale } from '../lib/i18n';

function Status({ state, locale }: { state: FormState; locale: Locale }) {
  return state.message ? <p role="status" className={state.ok ? 'success' : 'error'}>{copy[locale][state.message]}</p> : null;
}

export function LoginForm({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [sent, send, sending] = useActionState(sendCode, {});
  const [verified, verify, verifying] = useActionState(verifyCode, {});
  return <>
    <form action={send} className="flow">
      <label>{t.email}<span className="input-icon"><Mail size={18}/><input dir="ltr" type="email" name="email" placeholder="name@example.com" defaultValue={sent.email} autoComplete="email" maxLength={254} required /></span></label>
      <button className={sent.ok ? 'secondary' : 'primary'} disabled={sending} aria-busy={sending}>{t.send}</button>
      <Status state={sent} locale={locale}/>
    </form>
    {sent.email && <form action={verify} className="flow code-form" key={sent.email}>
      <input type="hidden" name="email" value={sent.email}/>
      <label>{t.code}<span className="input-icon"><KeyRound size={18}/><input dir="ltr" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,8}" required /></span></label>
      <button className="primary" disabled={verifying} aria-busy={verifying}>{t.verify}</button>
      <Status state={verified} locale={locale}/>
    </form>}
  </>;
}

type FormKind = 'invite' | 'publish' | 'profile' | 'accept' | 'domain' | 'level' | 'mentor' | 'followup' | 'promotion' | 'deleteAnnouncement' | 'selfLevel';
const actions = { invite: sendInvite, publish, profile: updateProfile, accept, domain: addSkillDomain, level: setSkillLevel, mentor: assignMentor, followup: addMentorUpdate, promotion: promoteMember, deleteAnnouncement, selfLevel: saveSelfAssessment };
export function MemberForm({ locale, kind, children }: { locale: Locale; kind: FormKind; children: ReactNode }) {
  const [state, action, pending] = useActionState(actions[kind], {});
  const t = copy[locale];
  const labels = { invite: t.sendInvite, publish: t.publish, profile: t.save, accept: t.accept, domain: t.addDomain, level: t.save, mentor: t.assign, followup: t.addNote, promotion: t.promote, deleteAnnouncement: t.deleteAnnouncement, selfLevel: t.save };
  return <form action={action} className="flow">
    {children}
    <button className="primary compact" disabled={pending} aria-busy={pending}>{labels[kind]}</button>
    <Status state={state} locale={locale}/>
  </form>;
}

type InstallPrompt = Event & { prompt: () => Promise<unknown> };
export function PwaSettings({ locale, publicKey }: { locale: Locale; publicKey: string | null }) {
  const t = copy[locale];
  const [install, setInstall] = useState<InstallPrompt>();
  const [availability, setAvailability] = useState<'checking'|'install'|'unsupported'|'blocked'|'ready'>('checking');
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<'saved'|'error'>();
  useEffect(() => {
    const appleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent)
      || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const standalone = window.matchMedia('(display-mode: standalone)').matches
      || (navigator as Navigator & { standalone?: boolean }).standalone;
    const availability = appleMobile && !standalone ? 'install' : 'unsupported';
    if (!('serviceWorker' in navigator)) {
      queueMicrotask(() => setAvailability(availability));
      return;
    }
    const listener = (event: Event) => { event.preventDefault(); setInstall(event as InstallPrompt); };
    const installed = () => setInstall(undefined);
    window.addEventListener('beforeinstallprompt', listener);
    window.addEventListener('appinstalled', installed);
    void navigator.serviceWorker.register('/sw.js').then(async () => {
      const registration = await navigator.serviceWorker.ready;
      if (availability === 'install' || !('PushManager' in window) || !('Notification' in window)) {
        setAvailability(availability);
        return;
      }
      setEnabled(Boolean(await registration.pushManager.getSubscription()));
      setAvailability(Notification.permission === 'denied' ? 'blocked' : 'ready');
    }).catch(() => setAvailability(availability));
    return () => {
      window.removeEventListener('beforeinstallprompt', listener);
      window.removeEventListener('appinstalled', installed);
    };
  }, [publicKey]);
  async function toggle() {
    if (!publicKey || busy) return;
    setBusy(true);
    setStatus(undefined);
    try {
      if (!enabled && await Notification.requestPermission() !== 'granted') {
        if (Notification.permission === 'denied') setAvailability('blocked');
        return;
      }
      const registration = await navigator.serviceWorker.ready;
      const current = await registration.pushManager.getSubscription();
      if (current && enabled) {
        if (!await savePush({ endpoint: current.endpoint, p256dh: '', auth_secret: '' }, true)) throw new Error();
        await current.unsubscribe();
        setEnabled(false);
      } else {
        const base64 = publicKey.replaceAll('-', '+').replaceAll('_', '/');
        const applicationServerKey = Uint8Array.from(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')), (c) => c.charCodeAt(0));
        const subscription = current || await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey });
        const { keys } = subscription.toJSON();
        if (!keys || !await savePush({ endpoint: subscription.endpoint, p256dh: keys.p256dh, auth_secret: keys.auth }, false)) {
          if (!current) await subscription.unsubscribe();
          throw new Error();
        }
        setEnabled(true);
      }
      setStatus('saved');
    } catch {
      setStatus('error');
    } finally {
      setBusy(false);
    }
  }
  return <>
    <section className="panel" id="install"><Download size={22}/><h2>{t.install}</h2><p>{t.installHelp}</p>
      {install && <button className="secondary" onClick={async () => { await install.prompt(); setInstall(undefined); }}>{t.install}</button>}
    </section>
    <section className="panel" id="push"><Bell size={22}/><h2>{t.push}</h2><p>{t.pushHelp}</p>
      {!publicKey ? <p role="status">{t.pushSetup}</p>
        : availability === 'ready' ? <button className="secondary" disabled={busy} onClick={toggle}>{enabled ? t.disable : t.enable}</button>
        : <p role="status">{{ checking: t.pushChecking, install: t.pushInstall, unsupported: t.unavailable, blocked: t.pushBlocked }[availability]}</p>}
      {status && <p role="status">{t[status]}</p>}
    </section>
  </>;
}
