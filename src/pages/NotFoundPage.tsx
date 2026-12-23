import { Link } from 'react-router-dom';
import { useCopy } from '../copy';

export function NotFoundPage() {
  const c = useCopy().notFound;
  return (
    <div className="px-4 py-32 text-center">
      <h1 className="text-3xl font-bold text-gray-900">{c.title}</h1>
      <p className="mt-3 text-gray-600">{c.text}</p>
      <Link to="/" className="btn-primary mt-8 inline-block">
        {c.home}
      </Link>
    </div>
  );
}
