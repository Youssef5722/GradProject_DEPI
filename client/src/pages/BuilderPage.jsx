import { Link, useParams } from 'react-router-dom';

export default function BuilderPage() {
  const { step } = useParams();

  return (
    <main className="container py-4">
      <h1>Builder</h1>
      <p>Current step: {step}</p>
      <Link to="/preview">Go to Preview</Link>
    </main>
  );
}
