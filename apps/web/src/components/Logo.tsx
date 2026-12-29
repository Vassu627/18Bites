import Image from "next/image";
import Link from "next/link";

type Props = {
  href?: string;
  className?: string;
  height?: number;
};

const LOGO_WIDTH = 994;
const LOGO_HEIGHT = 255;

/**
 * Full 18Bites wordmark (mint 18, white Bites, cricket ball) — raster brand asset.
 */
export function Logo({ href = "/", className = "", height = 40 }: Props) {
  const width = Math.round((height / LOGO_HEIGHT) * LOGO_WIDTH);

  const mark = (
    <Image
      src="/logo.png"
      alt="18Bites"
      width={width}
      height={height}
      className={`h-auto max-w-none object-contain object-left ${className}`}
      style={{ height, width: "auto" }}
      priority
    />
  );

  if (href) {
    return (
      <Link href={href} className="inline-block shrink-0" aria-label="18Bites home">
        {mark}
      </Link>
    );
  }
  return mark;
}
