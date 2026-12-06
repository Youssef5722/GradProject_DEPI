import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SCHEMA_VERSION } from '@pg/shared';

export default function HomePage() {
  const [health, setHealth] = useState('loading...');

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => setHealth(data.status))
      .catch(() => setHealth('unreachable'));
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
