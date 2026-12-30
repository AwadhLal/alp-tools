import { Suspense, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Heart, ShieldCheck, Laptop, Server } from 'lucide-react';
import { toast } from 'sonner';
import { CATEGORY_MAP, getToolBySlug, getToolsByCategory } from '@alp-tools/shared';
import { getCategoryTheme } from '@/lib/categoryTheme';
import { getToolComponent } from '@/registry/toolComponents';
import { useAuthStore } from '@/stores/authStore';
import { apiRequest } from '@/services/apiClient';
import { ToolCard } from '@/components/tools/ToolCard';
import { Accordion } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { NotFoundPage } from './ErrorPages';
import { cn } from '@/lib/utils';

export function ToolDetailPage() {
  const { category, slug } = useParams();
  const { user } = useAuthStore();
  const tool = getToolBySlug(category, slug);
  const categoryInfo = CATEGORY_MAP[category];
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    if (!tool) return;
    try {
      const existing = JSON.parse(localStorage.getItem('alp-recent-tools') || '[]');
      const next = [tool.id, ...(Array.isArray(existing) ? existing.filter((id) => id !== tool.id) : [])].slice(0, 6);
      localStorage.setItem('alp-recent-tools', JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }, [tool]);

  useEffect(() => {
    if (!user || !tool) {
      setIsFavorite(false);
      return;
    }
    apiRequest('/favorites')
      .then((res) => {
        const favs = res?.data?.favorites || [];
        setIsFavorite(favs.some((f) => f.toolId === tool.id));
      })
      .catch(() => {});
  }, [user, tool]);

  if (!tool || !categoryInfo) {
    return <NotFoundPage />;
  }

  const ToolComponent = getToolComponent(tool.id);
  const theme = getCategoryTheme(category);
  const CategoryIcon = theme.icon;
  const relatedTools = getToolsByCategory(category)
    .filter((t) => t.id !== tool.id)
    .slice(0, 4);

  const toggleFavorite = async () => {
    if (!user) {
      toast.info('Sign in to save favorite tools.');
      return;
    }
    try {
      if (isFavorite) {
        await apiRequest(`/favorites/${tool.id}`, { method: 'DELETE' });
        setIsFavorite(false);
        toast.success('Removed from favorites.');
      } else {
        await apiRequest(`/favorites/${tool.id}`, { method: 'POST' });
        setIsFavorite(true);
        toast.success('Added to favorites.');
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const toolFaqs = [
    {
      q: `How does ${tool.name} handle my data?`,
      a:
        tool.processingMode === 'client'
          ? 'This tool runs locally in your browser. Your files and inputs are not uploaded to our servers.'
          : 'This tool uses secure HTTPS requests when saving or processing data on our backend.',
    },
    {
      q: 'What formats and limits apply?',
      a:
        tool.acceptedFormats?.length > 0
          ? `Accepted formats: ${tool.acceptedFormats.join(', ')}. Maximum file size: ${tool.maxFileSizeMB} MB per file.`
          : 'Accepts text or numeric input directly in memory with real-time validation.',
    },
  ];

  return (
    <div className="container py-8 sm:py-10 space-y-10">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground flex flex-wrap gap-2">
        <Link to="/" className="hover:text-primary">Home</Link>
        <span>/</span>
        <Link to="/tools" className="hover:text-primary">Tools</Link>
        <span>/</span>
        <Link to={`/tools/${categoryInfo.slug}`} className="hover:text-primary">
          {categoryInfo.name}
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium">{tool.name}</span>
      </nav>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-6">
        <div className="flex items-start gap-4">
          <div className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-xl', theme.iconBg)}>
            <CategoryIcon className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{tool.name}</h1>
              <Badge variant="muted" className="gap-1.5">
                {tool.processingMode === 'client' ? (
                  <Laptop className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                ) : (
                  <Server className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                )}
                {tool.processingMode === 'client'
                  ? 'Processed locally in your browser'
                  : tool.processingMode === 'hybrid'
                  ? 'Browser processing + optional save'
                  : 'Requires secure server processing'}
              </Badge>
            </div>
            <p className="text-muted-foreground">{tool.description}</p>
          </div>
        </div>

        <Button
          type="button"
          variant={isFavorite ? 'default' : 'outline'}
          size="sm"
          onClick={toggleFavorite}
          className="shrink-0 gap-1.5 self-start sm:self-center"
        >
          <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} aria-hidden="true" />
          <span>{isFavorite ? 'Favorited' : 'Favorite'}</span>
        </Button>
      </div>

      {/* Main Tool Workspace */}
      {ToolComponent ? (
        <Suspense
          fallback={
            <Card>
              <CardContent className="py-12 text-center text-sm text-muted-foreground">
                Loading tool workspace...
              </CardContent>
            </Card>
          }
        >
          <ToolComponent tool={tool} />
        </Suspense>
      ) : (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            This tool module is currently unavailable.
          </CardContent>
        </Card>
      )}

      {/* How to use, Formats & Privacy */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4 border-t">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">How to Use</CardTitle>
            <CardDescription className="leading-relaxed">
              1. Provide your input or upload supported files. 2. Configure any options. 3. Run the
              tool and download, copy, or reset your result.
            </CardDescription>
          </CardHeader>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Supported Formats &amp; Limits</CardTitle>
            <CardDescription className="leading-relaxed">
              {tool.acceptedFormats?.length > 0
                ? `Accepted types: ${tool.acceptedFormats.join(', ')} • Max file size: ${tool.maxFileSizeMB} MB per file.`
                : 'Text or numeric input processed directly in memory.'}
            </CardDescription>
          </CardHeader>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>Privacy &amp; Processing</span>
            </CardTitle>
            <CardDescription className="leading-relaxed">
              {tool.processingMode === 'client'
                ? 'Your files and inputs stay on your device. Temporary object URLs are revoked automatically.'
                : 'Data is transmitted over HTTPS and handled strictly under our Privacy Policy.'}
            </CardDescription>
          </CardHeader>
        </Card>
      </div>

      {/* Tool FAQ */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight">Tool FAQ</h2>
        <Accordion items={toolFaqs} />
      </section>

      {relatedTools.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold tracking-tight">Related {categoryInfo.name}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {relatedTools.map((rel) => (
              <ToolCard key={rel.id} tool={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
