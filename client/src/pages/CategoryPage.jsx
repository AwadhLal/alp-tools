import { Link, useParams } from 'react-router-dom';
import { CATEGORY_MAP, getToolsByCategory } from '@alp-tools/shared';
import { getCategoryTheme } from '@/lib/categoryTheme';
import { ToolCard } from '@/components/tools/ToolCard';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { NotFoundPage } from './ErrorPages';
import { cn } from '@/lib/utils';

export function CategoryPage() {
  const { category } = useParams();
  const categoryInfo = CATEGORY_MAP[category];

  if (!categoryInfo) {
    return <NotFoundPage />;
  }

  const tools = getToolsByCategory(category);
  const theme = getCategoryTheme(category);
  const Icon = theme.icon;

  return (
    <div className="container py-10 space-y-8">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground flex gap-2">
        <Link to="/" className="hover:text-primary">Home</Link>
        <span>/</span>
        <Link to="/tools" className="hover:text-primary">Tools</Link>
        <span>/</span>
        <span className="text-foreground font-medium">{categoryInfo.name}</span>
      </nav>

      <div className="flex flex-col sm:flex-row sm:items-center gap-4 border-b pb-6">
        <div className={cn('flex h-14 w-14 shrink-0 items-center justify-center rounded-xl', theme.iconBg)}>
          <Icon className="h-7 w-7" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-3xl font-bold tracking-tight">{categoryInfo.name}</h1>
            <Badge variant="outline">
              {tools.length > 0 ? `${tools.length} active` : 'Unavailable'}
            </Badge>
          </div>
          <p className="text-muted-foreground">{categoryInfo.description}</p>
        </div>
      </div>

      {tools.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {tools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center space-y-2">
            <p className="font-medium">No active tools in {categoryInfo.name}</p>
            <p className="text-sm text-muted-foreground max-w-lg mx-auto">
              {category === 'ai'
                ? 'AI tools are temporarily unavailable until AI processing services are activated by an administrator.'
                : 'Tools in this category require additional server processing services before activation.'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
