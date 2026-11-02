import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export interface LogoProps {
  className?: string;
  imageClassName?: string;
  variant?: 'default' | 'white';
}

function Logo({ className, imageClassName, variant = 'default' }: LogoProps = {}) {
  return (
    <Link href="/" prefetch={true} className={cn('shrink-0 inline-block', className)}>
      <Image
        src="/logos/main-logo.svg"
        alt="SHAZ"
        width={132}
        height={38}
        className={cn(
          'object-contain w-22 md:w-32 h-auto',
          variant === 'white' && 'brightness-0 invert',
          imageClassName
        )}
      />
    </Link>
  );
}

export default Logo;
