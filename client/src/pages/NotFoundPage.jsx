
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <main className="container py-5 text-center">
      <h1>404 - Page Not Found</h1>

      <p>
        Sorry, the page you are looking for does not exist.
      </p>

      <Link to="/" className="btn btn-primary">
        Back to Home
      </Link>
    </main>
  );
}
