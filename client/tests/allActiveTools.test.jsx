import { describe, it, expect } from 'vitest';
import {
  TOOL_REGISTRY,
  CATEGORY_MAP,
  ToolDefinitionSchema,
  getActiveTools,
} from '@alp-tools/shared';
import { TOOL_COMPONENT_MAP } from '@/registry/toolComponents';

describe('Phase 9 Registry Integrity & All Active Tools Verification', () => {
  const activeTools = getActiveTools();

  it('has 48 active tools and keeps all 8 key-gated AI tools disabled until configured', () => {
    expect(TOOL_REGISTRY).toHaveLength(56);
    expect(activeTools).toHaveLength(48);

    const disabledIds = TOOL_REGISTRY.filter((t) => t.status === 'disabled').map((t) => t.id);
    expect(disabledIds).toEqual(
      expect.arrayContaining([
        'ai-resume-analyzer',
        'ai-email-writer',
        'ai-text-summarizer',
        'ai-grammar-checker',
        'ai-application-writer',
        'ai-interview-assistant',
        'ai-translator',
        'ai-document-assistant',
      ])
    );
  });

  it('every active tool passes Zod schema, has a valid category, and has a lazy component', () => {
    for (const tool of activeTools) {
      const parsed = ToolDefinitionSchema.safeParse(tool);
      expect(parsed.success, `Schema failed for ${tool.id}`).toBe(true);
      expect(CATEGORY_MAP[tool.category], `Missing category for ${tool.id}`).toBeTruthy();
      expect(TOOL_COMPONENT_MAP[tool.id], `Missing component for ${tool.id}`).toBeTruthy();
    }
  });
});
