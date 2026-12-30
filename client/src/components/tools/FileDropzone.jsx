import { useRef, useState } from 'react';
import { Upload, X, ArrowUp, ArrowDown, FileIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatBytes } from '@/utils/fileHelpers';

export function FileDropzone({
  files = [],
  onFilesChange,
  acceptedFormats = [],
  maxFileSizeMB = 20,
  multiple = false,
  label = 'Drop files here or click to browse',
  onError,
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const maxBytes = maxFileSizeMB * 1024 * 1024;

  const validateAndAdd = (fileList) => {
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    const valid = [];
    const errors = [];

    for (const file of incoming) {
      if (acceptedFormats.length > 0 && !acceptedFormats.includes(file.type)) {
        errors.push(`"${file.name}" has unsupported format (${file.type || 'unknown'}).`);
        continue;
      }
      if (maxFileSizeMB > 0 && file.size > maxBytes) {
        errors.push(`"${file.name}" exceeds the ${maxFileSizeMB} MB limit.`);
        continue;
      }
      valid.push(file);
    }

    if (errors.length > 0 && onError) {
      onError(errors.join(' '));
    }

    if (valid.length > 0) {
      onFilesChange(multiple ? [...files, ...valid] : [valid[0]]);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    validateAndAdd(e.dataTransfer.files);
  };

  const removeAt = (index) => {
    onFilesChange(files.filter((_, i) => i !== index));
  };

  const moveItem = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= files.length) return;
    const copy = [...files];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    onFilesChange(copy);
  };

  const acceptAttr = acceptedFormats.join(',');

  return (
    <div className="space-y-4">
      <div
        role="button"
        tabIndex={0}
        aria-label={label}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 sm:p-10 text-center cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          isDragging
            ? 'border-primary bg-primary/5 scale-[1.01]'
            : 'border-border bg-muted/20 hover:border-primary/60 hover:bg-muted/40'
        }`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary mb-3">
          <Upload className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="text-sm font-semibold">{label}</p>
        <p className="text-xs text-muted-foreground mt-1.5">
          {acceptedFormats.length > 0 ? `Accepted: ${acceptedFormats.join(', ')}` : 'Any file'} •
          Max {maxFileSizeMB} MB per file
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={acceptAttr}
          multiple={multiple}
          className="hidden"
          onChange={(e) => {
            validateAndAdd(e.target.files);
            e.target.value = '';
          }}
        />
      </div>

      {files.length > 0 && (
        <ul className="space-y-2" aria-label="Selected files">
          {files.map((file, idx) => (
            <li
              key={`${file.name}-${file.size}-${idx}`}
              className="flex items-center justify-between gap-3 rounded-md border bg-card px-3 py-2 text-sm"
            >
              <div className="flex items-center gap-2 min-w-0">
                <FileIcon className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                <span className="truncate font-medium">{file.name}</span>
                <span className="text-xs text-muted-foreground shrink-0">
                  ({formatBytes(file.size)})
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {multiple && files.length > 1 && (
                  <>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Move ${file.name} up`}
                    >
                      <ArrowUp className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === files.length - 1}
                      aria-label={`Move ${file.name} down`}
                    >
                      <ArrowDown className="h-4 w-4" />
                    </Button>
                  </>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeAt(idx)}
                  aria-label={`Remove ${file.name}`}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
