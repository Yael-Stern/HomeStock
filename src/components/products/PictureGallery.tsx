import { pictures, type Picture } from './pictures';

interface PictureGalleryProps {
  /** Pictures of this category come first. */
  category: string;
  onSelect: (picture: Picture) => void;
}

export function PictureGallery({ category, onSelect }: PictureGalleryProps) {
  const sorted = pictures.toSorted(
    (a, b) => Number(b.category === category) - Number(a.category === category),
  );
  return (
    <ul
      aria-label="גלריית תמונות"
      className="grid max-h-72 grid-cols-3 gap-3 overflow-y-auto border-y border-line p-2 sm:grid-cols-5"
    >
      {sorted.map((picture) => (
        <li key={picture.id}>
          <button
            type="button"
            onClick={() => onSelect(picture)}
            className="flex w-full flex-col items-center gap-1 text-sm hover:text-brand"
          >
            <img
              src={picture.url}
              alt=""
              loading="lazy"
              className="aspect-[100/110] w-full rounded-t-full object-cover"
            />
            {picture.name}
          </button>
        </li>
      ))}
    </ul>
  );
}
