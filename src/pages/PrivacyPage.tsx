import { useCopy } from '../copy';
import { CONTACT_EMAIL } from '../lib/config';

export function PrivacyPage() {
  const c = useCopy().privacy;
  return (
    <article className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <h1 className="text-4xl font-bold text-gray-900">{c.title}</h1>
      <p className="mt-3 text-lg text-gray-600">{c.intro}</p>
      {c.blocks.map((block) => (
        <section key={block.title} className="mt-8">
          <h2 className="text-xl font-semibold text-gray-900">{block.title}</h2>
          <p className="mt-2 leading-relaxed text-gray-700">{block.text}</p>
        </section>
      ))}
      <p className="mt-8 text-gray-700">
        {c.contact}{' '}
        <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-primary-700 underline">
          {CONTACT_EMAIL}
        </a>
        .
      </p>
    </article>
  );
}
