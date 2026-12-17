import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { PrivacyContent } from '@/components'
import type { Locale } from '@/i18n/routing'
import { getAlternates, getSharedOpenGraph } from '@/utils'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale
  const t = await getTranslations({ locale, namespace: 'Metadata' })
  const alternates = getAlternates(locale, '/privacy')

  return {
    title: t('privacy.title'),
    description: t('privacy.description'),
    alternates,
    openGraph: {
      ...getSharedOpenGraph(locale, t('ogImageAlt')),
      url: alternates.canonical,
      title: t('privacy.ogTitle'),
      description: t('privacy.ogDescription'),
    },
    twitter: {
      card: 'summary_large_image',
      title: t('privacy.ogTitle'),
      description: t('privacy.ogDescription'),
    },
  }
}

export const dynamic = 'force-static'

export default async function Privacy({ params }: Props) {
  setRequestLocale((await params).locale as Locale)

  return <PrivacyContent />
}
