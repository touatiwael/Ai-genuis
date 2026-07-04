import mathDoodles from "@/assets/math-doodles.png";

/**
 * Shared ambient background used on every route.
 * Extracted from the landing hero so student / teacher / admin / auth pages
 * all share the same "deep space + chalk math" atmosphere.
 */
export function AppBackground() {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 bg-repeat opacity-[0.22] invert dark:invert-0 dark:opacity-[0.12] sm:opacity-[0.26] dark:sm:opacity-[0.14] lg:opacity-[0.3] dark:lg:opacity-[0.16]"
        style={{ backgroundImage: `url(${mathDoodles})`, backgroundSize: "720px 405px" }}
      />
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,color-mix(in_oklab,var(--background)_70%,transparent)_0%,color-mix(in_oklab,var(--background)_55%,transparent)_40%,color-mix(in_oklab,var(--background)_35%,transparent)_75%,color-mix(in_oklab,var(--background)_60%,transparent)_100%)]"
      />
      <div className="pointer-events-none fixed -left-40 top-1/4 -z-10 h-96 w-96 rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none fixed -right-32 bottom-0 -z-10 h-96 w-96 rounded-full bg-gold/10 blur-3xl" />
    </>
  );
}
