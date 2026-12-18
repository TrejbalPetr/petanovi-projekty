import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';
// Texty rozhraní — upravují se v Keystatic ("🌐 Texty webu"), každý text má CS i EN
import texts from '../../content/settings/texts.json';

type Texts = Record<string, Record<string, { cs: string; en: string }>>;

// { sekce: { klíč: { cs, en } } } → { sekce: { klíč: text v daném jazyce } }
function messagesFor(locale: 'cs' | 'en') {
  return Object.fromEntries(
    Object.entries(texts as Texts).map(([ns, entries]) => [
      ns,
      Object.fromEntries(
        Object.entries(entries).map(([key, value]) => [key, value[locale] || value.cs || value.en])
      ),
    ])
  );
}

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;
  if (!locale || !(routing.locales as readonly string[]).includes(locale)) {
    locale = routing.defaultLocale;
  }
  return {
    locale,
    messages: messagesFor(locale as 'cs' | 'en'),
  };
});
