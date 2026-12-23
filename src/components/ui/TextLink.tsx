import { Link, type LinkProps } from 'react-router';

export function TextLink(props: LinkProps) {
  return <Link className="font-medium text-brand underline decoration-brass underline-offset-6 hover:decoration-2" {...props} />;
}
