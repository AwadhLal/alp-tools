import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Activity, HelpCircle, Mail, MessageSquare, Search, X } from 'lucide-react';
import { getFaqData } from '@/data/faqData';
import { usePublicSettings } from '@/hooks/usePublicSettings';
import { Accordion } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export function FaqPage() {
  const { i18n } = useTranslation();
  const settings = usePublicSettings();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const { copy, categories, items } = useMemo(
    () => getFaqData(i18n.language),
    [i18n.language]
  );

  const categoryCounts = useMemo(() => {
    const counts = { all: items.length };
    for (const item of items) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q);
    });
  }, [items, searchQuery, selectedCategory]);

  const groupedSections = useMemo(() => {
    if (selectedCategory !== 'all' || searchQuery.trim()) {
      const catLabel =
        categories.find((c) => c.id === selectedCategory)?.name || copy.allCategory;
      return filteredItems.length
        ? [{ id: selectedCategory, name: catLabel, items: filteredItems }]
        : [];
    }
    return categories
      .map((cat) => ({
        ...cat,
        items: filteredItems.filter((item) => item.category === cat.id),
      }))
      .filter((section) => section.items.length > 0);
  }, [categories, copy.allCategory, filteredItems, searchQuery, selectedCategory]);

  const handleReset = () => {
    setSearchQuery('');
    setSelectedCategory('all');
  };

  return (
    <div className="container max-w-4xl py-10 sm:py-12 space-y-8">
      <div className="space-y-3">
        <Badge variant="outline" className="gap-1.5">
          <HelpCircle className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          {copy.badge}
        </Badge>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">{copy.title}</h1>
        <p className="text-base text-muted-foreground leading-relaxed max-w-3xl">
          {copy.subtitle}
        </p>
      </div>

      {/* Search & Category Controls */}
      <div className="space-y-4">
        <div className="relative">
          <Search
            className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground pointer-events-none"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
            aria-label={copy.searchAriaLabel}
            className="pl-10 pr-20 h-11 bg-card"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label={copy.clearSearch}
              className="absolute right-2.5 top-2 inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.clearSearch}</span>
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="FAQ categories"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            aria-pressed={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              selectedCategory === 'all'
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            {copy.allCategory} ({categoryCounts.all || 0})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              aria-pressed={selectedCategory === cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                selectedCategory === cat.id
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card text-muted-foreground hover:text-foreground'
              }`}
            >
              {cat.name} ({categoryCounts[cat.id] || 0})
            </button>
          ))}
        </div>

        <p className="text-xs text-muted-foreground" aria-live="polite">
          {copy.showingCount(filteredItems.length, items.length)}
        </p>
      </div>

      {/* FAQ Accordions */}
      {groupedSections.length > 0 ? (
        <div className="space-y-8">
          {groupedSections.map((section, idx) => (
            <section
              key={section.id}
              aria-labelledby={`faq-cat-${section.id}`}
              className="space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h2
                  id={`faq-cat-${section.id}`}
                  className="text-lg font-semibold tracking-tight text-foreground"
                >
                  {section.name}
                </h2>
                <Badge variant="muted">{section.items.length}</Badge>
              </div>
              <Accordion
                key={`${i18n.language}-${selectedCategory}-${section.id}-${searchQuery}`}
                items={section.items}
                defaultOpenIndex={idx === 0 ? 0 : -1}
              />
            </section>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center space-y-3">
            <p className="font-medium text-foreground">{copy.emptyTitle}</p>
            <p className="text-sm text-muted-foreground">{copy.emptyDescription}</p>
            <Button type="button" variant="outline" size="sm" onClick={handleReset}>
              {copy.resetFilters}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Contact Support Card */}
      <Card className="bg-muted/30">
        <CardHeader>
          <CardTitle className="text-lg">{copy.supportTitle}</CardTitle>
          <CardDescription>{copy.supportDescription}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3">
          <Link to="/contact">
            <Button size="sm" className="gap-1.5">
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>{copy.contactCta}</span>
            </Button>
          </Link>
          <Link to="/status">
            <Button size="sm" variant="outline" className="gap-1.5">
              <Activity className="h-4 w-4" aria-hidden="true" />
              <span>{copy.statusCta}</span>
            </Button>
          </Link>
          {settings.supportEmail && (
            <a
              href={`mailto:${settings.supportEmail}`}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline sm:ml-auto"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>{settings.supportEmail}</span>
            </a>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
