'use client'

import { useTranslations } from 'next-intl'

import { Reveal } from '@/components'

const EMAIL = process.env.NEXT_PUBLIC_EMAIL
const PHONE = process.env.NEXT_PUBLIC_PHONE

type Section = { title: string; paragraphs?: string[]; items?: string[] }

export default function PrivacyContent() {
  const t = useTranslations('Privacy')
  const sections = t.raw('sections') as Section[]

  return (
    <section className="bg-white pt-28 pb-24 dark:bg-zinc-950">
      <div className="mx-auto max-w-3xl px-6">
        <Reveal
          as="h1"
          onMount
          className="text-4xl font-bold text-gh-fg md:text-5xl dark:text-white"
        >
          {t('heroTitle')}
        </Reveal>
        <Reveal
          as="p"
          onMount
          delay={0.15}
          className="mt-4 text-sm text-gh-muted dark:text-zinc-500"
        >
          {t('updated')}
        </Reveal>

        <Reveal
          as="p"
          onMount
          delay={0.3}
          className="mt-8 text-lg text-gh-muted dark:text-zinc-400"
        >
          {t('intro')}
        </Reveal>

        {sections.map((section) => (
          <Reveal key={section.title} className="mt-12">
            <h2 className="text-2xl font-semibold text-gh-fg dark:text-white">{section.title}</h2>
            {section.paragraphs?.map((paragraph) => (
              <p key={paragraph} className="mt-4 text-gh-muted dark:text-zinc-400">
                {paragraph}
              </p>
            ))}
            {section.items && (
              <ul className="mt-4 list-disc space-y-2 pl-6 text-gh-muted marker:text-amber-400 dark:text-zinc-400">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </Reveal>
        ))}

        <Reveal className="mt-12">
          <h2 className="text-2xl font-semibold text-gh-fg dark:text-white">
            {t('contactsTitle')}
          </h2>
          <p className="mt-4 text-gh-muted dark:text-zinc-400">{t('contactsText')}</p>
          <div className="mt-4 flex flex-col gap-2 text-lg">
            <a
              href={`mailto:${EMAIL}`}
              className="text-gh-fg transition-colors hover:text-amber-400 dark:text-white"
            >
              {EMAIL}
            </a>
            <a
              href={`tel:${PHONE}`}
              className="text-gh-fg transition-colors hover:text-amber-400 dark:text-white"
            >
              {PHONE}
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
