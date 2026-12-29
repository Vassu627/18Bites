import Image from "next/image";

/** Official 18Bites hero art — cricket + stadium + food (local asset). */
const HERO_SRC = "/hero-background.jpg";

export function HeroBackdrop() {
  return (
    <div className="absolute inset-0" aria-hidden>
      <Image
        src={HERO_SRC}
        alt=""
        fill
        priority
        className="object-cover object-center sm:object-[72%_center]"
        sizes="100vw"
        quality={90}
      />
      {/* Left readability for headline — keeps right side (player + food) visible */}
      <div className="absolute inset-0 bg-gradient-to-r from-brand-midnight/88 via-brand-midnight/45 to-transparent sm:from-brand-midnight/82 sm:via-brand-midnight/35" />
      <div className="absolute inset-0 bg-gradient-to-t from-brand-midnight/75 via-transparent to-brand-midnight/25" />
    </div>
  );
}
