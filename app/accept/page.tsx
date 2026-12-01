import { cookies } from 'next/headers';
import { copy, asLocale } from '../../lib/i18n';
import { Gate } from '../brand';
import { MemberForm } from '../forms';

export default async function Accept({ searchParams }: { searchParams: Promise<{ token_hash?: string }> }) {
  const locale = asLocale((await cookies()).get('ai_hub_locale')?.value);
  const t = copy[locale];
  const { token_hash } = await searchParams;
  return <Gate locale={locale}><h2>{t.accept}</h2>
    {typeof token_hash === 'string' && /^[a-z0-9_-]{24,160}$/i.test(token_hash)
      ? <><p>{t.acceptHelp}</p><MemberForm kind="accept" locale={locale}>
        <input type="hidden" name="token_hash" value={token_hash}/>
      </MemberForm></> : <p role="status">{t.invalidLink}</p>}
  </Gate>;
}
