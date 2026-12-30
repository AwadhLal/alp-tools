import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { searchTools } from '@alp-tools/shared';
import { getCategoryTheme } from '@/lib/categoryTheme';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export function ToolSearchInput({
  placeholder = 'Search tools by name or keyword...',
  submitLabel = 'Search',
  showSubmitButton = false,
  size = 'md',
  onSelect,
  className,
}) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef(null);
  const navigate = useNavigate();

  const suggestions = query.trim().length > 0 ? searchTools(query).slice(0, 7) : [];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const goToTool = (tool) => {
    setOpen(false);
    setActiveIndex(-1);
    if (onSelect) onSelect();
    navigate(`/tools/${tool.category}/${tool.slug}`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (activeIndex >= 0 && suggestions[activeIndex]) {
      goToTool(suggestions[activeIndex]);
      return;
    }
    const q = query.trim();
    setOpen(false);
    if (onSelect) onSelect();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/tools');
  };

  const handleKeyDown = (e) => {
    if (!open || suggestions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  return (
    <div ref={containerRef} className={cn('relative w-full', className)}>
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5 w-full">
        <div className="relative flex-1">
          <Search
            className={cn(
              'absolute left-3.5 text-muted-foreground pointer-events-none',
              size === 'lg' ? 'top-3.5 h-5 w-5' : 'top-2.5 h-4 w-4'
            )}
            aria-hidden="true"
          />
          <Input
            type="search"
            role="combobox"
            aria-expanded={open && suggestions.length > 0}
            aria-autocomplete="list"
            aria-label={placeholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setActiveIndex(-1);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className={cn(
              'w-full bg-card',
              size === 'lg' ? 'h-12 pl-11 pr-4 text-base shadow-sm' : 'h-9 pl-9 text-sm'
            )}
          />
        </div>
        {showSubmitButton && (
          <Button type="submit" size="lg" className="h-12 px-6 shrink-0">
            {submitLabel}
          </Button>
        )}
      </form>

      {open && suggestions.length > 0 && (
        <ul
          role="listbox"
          className="absolute z-50 mt-1.5 w-full rounded-xl border bg-card p-1.5 shadow-lg"
        >
          {suggestions.map((tool, idx) => {
            const theme = getCategoryTheme(tool.category);
            const Icon = theme.icon;
            return (
              <li key={tool.id} role="option" aria-selected={activeIndex === idx}>
                <button
                  type="button"
                  onClick={() => goToTool(tool)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors',
                    activeIndex === idx ? 'bg-accent text-accent-foreground' : 'hover:bg-muted/60'
                  )}
                >
                  <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-md', theme.iconBg)}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-medium truncate">{tool.name}</span>
                    <span className="block text-xs text-muted-foreground truncate">
                      {tool.description}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
