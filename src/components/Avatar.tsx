/* eslint-disable @next/next/no-img-element -- avatars are already 256 px WebP files made by sharp */
export function Avatar({ name, src, size = 36 }: { name: string; src: string | null; size?: number }) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        width={size}
        height={size}
        className="rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      className="bg-brand-100 text-brand-800 inline-flex items-center justify-center rounded-full font-bold"
      style={{ width: size, height: size, fontSize: size * 0.45 }}
    >
      {name.slice(0, 1)}
    </span>
  );
}
