import { SearchX } from 'lucide-react';
import { Link } from 'react-router';
import { buttonClass } from '@/components/ui/buttonClass';
import { EmptyState } from '@/components/ui/states';

export function NotFoundPage() {
  return (
    <EmptyState
      icon={SearchX}
      title="העמוד לא נמצא"
      description="ייתכן שהקישור שגוי או שהעמוד הוסר."
      action={
        <Link to="/" className={buttonClass()}>
          חזרה לעמוד הראשי
        </Link>
      }
    />
  );
}
