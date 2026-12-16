import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SCHEMA_VERSION } from '@pg/shared';
import { getHealth, isApiError } from '../api/index.js';

export default function HomePage() {
  const [health, setHealth] = useState('loading...');

  useEffect(() => {
    const controller = new AbortController();

    getHealth({ signal: controller.signal })
      .then((data) => setHealth(data.status))
      .catch((err) => {
        if (isApiError(err) && err.code === 'CANCELLED') return;
        setHealth('unreachable');
      });

    return () => controller.abort();
  }, []);

  return (
    <main className="container py-4">
      <h1>PortfolioGenie</h1>
      <p>
        Server health: {health} | Schema version: {SCHEMA_VERSION}
      </p>
      <Link to="/builder/template">Go to Builder</Link>
    </main>
  );
}
