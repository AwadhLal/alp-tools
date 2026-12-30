import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

function ErrorTemplate({ code, title, description }) {
  return (
    <div className="container py-24 text-center space-y-4 max-w-lg">
      <p className="text-sm font-semibold text-primary">{code}</p>
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      <p className="text-muted-foreground">{description}</p>
      <div className="pt-2">
        <Link to="/">
          <Button>Return Home</Button>
        </Link>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <ErrorTemplate
      code="404"
      title="Page Not Found"
      description="The page or tool you requested does not exist or is currently unavailable."
    />
  );
}

export function ForbiddenPage() {
  return (
    <ErrorTemplate
      code="403"
      title="Access Forbidden"
      description="You do not have permission to view this resource."
    />
  );
}

export function ServerErrorPage() {
  return (
    <ErrorTemplate
      code="500"
      title="Internal Server Error"
      description="Something went wrong on our end. Please try again shortly."
    />
  );
}

export function MaintenancePage({ supportEmail = '' }) {
  return (
    <div className="container py-24 text-center space-y-4 max-w-lg">
      <p className="text-sm font-semibold text-primary">503</p>
      <h1 className="text-3xl font-bold tracking-tight">Scheduled Maintenance</h1>
      <p className="text-muted-foreground">
        ALP Tools is currently undergoing scheduled maintenance and will be back online shortly.
      </p>
      {supportEmail && (
        <p className="text-xs text-muted-foreground">
          Need urgent assistance? Contact{' '}
          <a href={`mailto:${supportEmail}`} className="text-primary hover:underline font-medium">
            {supportEmail}
          </a>
        </p>
      )}
      <div className="pt-2 flex flex-wrap justify-center gap-3">
        <Link to="/status">
          <Button variant="outline">System Status</Button>
        </Link>
        <Link to="/login">
          <Button>Administrator Sign In</Button>
        </Link>
      </div>
    </div>
  );
}

export function OfflinePage() {
  return (
    <ErrorTemplate
      code="OFFLINE"
      title="You Are Offline"
      description="Check your internet connection. Compatible client-side tools work offline once cached."
    />
  );
}
