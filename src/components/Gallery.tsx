"use client";

/* eslint-disable @next/next/no-img-element -- large WebP images made by sharp, with their real sizes */
import { useState } from "react";

type Img = { src: string; thumb: string; width: number; height: number };

// Width and height on every image: the browser reserves the space, so the page never jumps.
export function Gallery({ images, title }: { images: Img[]; title: string }) {
  const [index, setIndex] = useState(0);
  const main = images[index];
  if (!main) return <div className="aspect-[4/3] rounded-2xl bg-slate-100" />;
  return (
    <div className="space-y-3">
      <img
        src={main.src}
        width={main.width}
        height={main.height}
        alt={title}
        className="h-auto w-full rounded-2xl bg-slate-100"
        data-testid="gallery-main"
      />
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`الصورة ${i + 1}`}
              className={`shrink-0 overflow-hidden rounded-xl border-2 ${i === index ? "border-brand-600" : "border-transparent"}`}
            >
              <img
                src={img.thumb}
                width={96}
                height={Math.round((96 * img.height) / img.width)}
                alt=""
                className="h-16 w-24 object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
