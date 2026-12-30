import { Link } from 'react-router-dom';
import { ArrowUpRight, Laptop, Server } from 'lucide-react';
import { getCategoryTheme } from '@/lib/categoryTheme';
import { cn } from '@/lib/utils';

export function ToolCard({ tool, className }) {
  const theme = getCategoryTheme(tool.category);
  const Icon = theme.icon;

  return (
    <Link
      to={`/tools/${tool.category}/${tool.slug}`}
      className={cn(
        'group flex h-full flex-col justify-between rounded-xl border bg-card p-5 shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        theme.hoverBorder,
        className
      )}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
              theme.iconBg
            )}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
          <ArrowUpRight
            className="h-4 w-4 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
            aria-hidden="true"
          />
        </div>

        <div className="space-y-1.5">
          <h3 className="font-semibold text-base text-card-foreground group-hover:text-primary transition-colors">
            {tool.name}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
            {tool.description}
          </p>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t flex items-center gap-1.5 text-xs text-muted-foreground">
        {tool.processingMode === 'client' ? (
          <>
            <Laptop className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Processed locally in browser</span>
          </>
        ) : (
          <>
            <Server className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{tool.processingMode === 'hybrid' ? 'Browser + optional save' : 'Secure server processing'}</span>
          </>
        )}
      </div>
    </Link>
  );
}
