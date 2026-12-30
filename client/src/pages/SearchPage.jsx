import { Link, useSearchParams } from 'react-router-dom';
import { searchTools } from '@alp-tools/shared';
import { ToolCard } from '@/components/tools/ToolCard';
import { ToolSearchInput } from '@/components/common/ToolSearchInput';
import { Card, CardContent } from '@/components/ui/card';

export function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const results = searchTools(query);

  return (
    <div className="container py-10 space-y-8">
      <div className="space-y-4 max-w-2xl">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Search Results</h1>
          <p className="text-muted-foreground">
            {query
              ? `${results.length} active tool(s) matching "${query}"`
              : `Showing all ${results.length} active tools`}
          </p>
        </div>
        <ToolSearchInput
          showSubmitButton
          submitLabel="Search"
          placeholder="Refine your search..."
        />
      </div>

      {results.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {results.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center space-y-2">
            <p className="font-medium">No matching active tools found</p>
            <p className="text-sm text-muted-foreground">
              Try a different keyword or browse our{' '}
              <Link to="/tools" className="text-primary hover:underline">
                all active tools
              </Link>
              .
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
