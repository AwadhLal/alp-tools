import { useState } from 'react';
import { Search } from 'lucide-react';
import { TOOL_CATEGORIES, getActiveTools, getToolsByCategory, searchTools } from '@alp-tools/shared';
import { ToolCard } from '@/components/tools/ToolCard';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';

export function ToolsPage() {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  const allActive = getActiveTools();
  const tools = searchTools(query, selectedCategory);

  return (
    <div className="container py-10 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">All Tools ({allActive.length})</h1>
        <p className="text-muted-foreground">
          Browse verified, active tools across PDF, Image, Student, Developer, Utility, Business,
          and AI categories.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter tools by keyword..."
            aria-label="Filter tools by keyword"
            className="pl-9 bg-card"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              selectedCategory === ''
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            All ({allActive.length})
          </button>
          {TOOL_CATEGORIES.map((cat) => {
            const count = getToolsByCategory(cat.slug).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                  selectedCategory === cat.slug
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-card text-muted-foreground hover:text-foreground'
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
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
            <p className="font-medium">No active tools match your filter</p>
            <p className="text-sm text-muted-foreground">
              {selectedCategory === 'ai'
                ? 'AI tools are temporarily unavailable while backend AI services are offline.'
                : 'Try a different keyword or select another category.'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
