import { Link } from 'react-router-dom';
import { FileQuestion } from 'lucide-react';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/common/Button';

export default function NotFoundPage() {
  return (
    <div className="container page-section">
      <EmptyState
        icon={FileQuestion}
        title="Page Not Found (404)"
        description="The SmartGov AI page you requested does not exist or has moved."
        action={
          <Link to="/home">
            <Button variant="primary">Return to Home</Button>
          </Link>
        }
      />
    </div>
  );
}
