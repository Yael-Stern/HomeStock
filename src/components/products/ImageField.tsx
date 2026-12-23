import { useEffect, useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { imageExtensions, validateImage } from '@/domain/product';
import type { ImageChange } from '@/services/product';
import { PictureGallery } from './PictureGallery';
import { pictureToFile, type Picture } from './pictures';
import { Vessel } from './Vessel';

interface ImageFieldProps {
  currentUrl: string | undefined;
  category: string;
  value: ImageChange;
  onChange: (value: ImageChange) => void;
}

export function ImageField({ currentUrl, category, value, onChange }: ImageFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>();
  const [previewUrl, setPreviewUrl] = useState<string>();
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const labelId = useId();

  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  const shownUrl = value === undefined ? currentUrl : value ? previewUrl : undefined;

  const select = (file: File | undefined) => {
    if (!file) return;
    const invalid = validateImage(file);
    setError(invalid);
    if (invalid) return;
    setPreviewUrl(URL.createObjectURL(file));
    onChange(file);
  };

  const selectPicture = async (picture: Picture) => {
    try {
      select(await pictureToFile(picture));
      setIsGalleryOpen(false);
    } catch {
      setError('לא הצלחנו לטעון את התמונה. אפשר לבחור תמונה אחרת.');
    }
  };

  return (
    <div role="group" aria-labelledby={labelId} className="flex flex-col gap-1.5">
      <span id={labelId} className="text-sm font-medium text-muted">
        תמונה (רשות)
      </span>
      <div className="flex flex-wrap items-center gap-3">
        {shownUrl ? (
          <img src={shownUrl} alt="" className="h-20 w-16 rounded-t-full object-cover" />
        ) : (
          <Vessel category={category} className="w-16" />
        )}
        <input
          ref={inputRef}
          type="file"
          accept={Object.keys(imageExtensions).join(',')}
          aria-label="בחירת קובץ תמונה"
          className="hidden"
          onChange={(event) => {
            select(event.target.files?.[0]);
            // Allows choosing the same file again after removing it.
            event.target.value = '';
          }}
        />
        <Button variant="secondary" onClick={() => inputRef.current?.click()}>
          העלאת תמונה
        </Button>
        <Button
          variant="secondary"
          aria-expanded={isGalleryOpen}
          onClick={() => setIsGalleryOpen((isOpen) => !isOpen)}
        >
          בחירה מהגלריה
        </Button>
        {shownUrl && (
          <Button variant="ghost" onClick={() => onChange(null)}>
            הסרה
          </Button>
        )}
      </div>
      {isGalleryOpen && (
        <PictureGallery category={category} onSelect={(picture) => void selectPicture(picture)} />
      )}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
