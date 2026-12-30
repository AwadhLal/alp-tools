import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/services/apiClient';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { NotFoundPage } from './ErrorPages';

export function BlogListPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['public-blog'],
    queryFn: () => apiRequest('/blog'),
  });
  const posts = data?.data?.posts || [];

  return (
    <div className="container py-12 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">ALP Tools Blog</h1>
        <p className="text-muted-foreground">
          Guides, productivity tips, and privacy-first engineering updates.
        </p>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading articles...</p>
      ) : posts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <Link key={post._id} to={`/blog/${post.slug}`}>
              <Card className="h-full hover:border-primary/60 transition-colors">
                <CardHeader>
                  <CardTitle className="text-lg">{post.title}</CardTitle>
                  <CardDescription>{post.excerpt}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  {(post.tags || []).map((tag) => (
                    <Badge key={tag} variant="muted">{tag}</Badge>
                  ))}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No published articles yet.
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export function BlogDetailPage() {
  const { slug } = useParams();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['public-blog', slug],
    queryFn: () => apiRequest(`/blog/${slug}`),
  });

  if (isLoading) {
    return <div className="container py-12 text-sm text-muted-foreground">Loading article...</div>;
  }
  if (isError || !data?.data?.post) {
    return <NotFoundPage />;
  }

  const post = data.data.post;
  const paragraphs = String(post.content || '').split(/\n{2,}/);

  return (
    <article className="container max-w-3xl py-12 space-y-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground flex gap-2">
        <Link to="/" className="hover:text-primary">Home</Link>
        <span>/</span>
        <Link to="/blog" className="hover:text-primary">Blog</Link>
        <span>/</span>
        <span className="text-foreground">{post.title}</span>
      </nav>

      <header className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight">{post.title}</h1>
        <p className="text-muted-foreground">{post.excerpt}</p>
      </header>

      <div className="space-y-4 leading-relaxed text-foreground">
        {paragraphs.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </div>
    </article>
  );
}
