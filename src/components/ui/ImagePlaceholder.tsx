"use client";

import { useState } from "react";
import Image from "next/image";
import { Image as ImageIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import { IMAGE_LQIP } from "@/lib/image-lqip";
import { cn } from "@/lib/utils";

interface ImagePlaceholderProps {
  src?: string;
  alt: string;
  aspect?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  objectPosition?: string;
}

export function ImagePlaceholder({
  src,
  alt,
  aspect,
  className,
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority = false,
  objectPosition = "center",
}: ImagePlaceholderProps) {
  const blurDataURL = src ? IMAGE_LQIP[src] : undefined;
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden bg-cyan-100/40",
        aspect,
        className
      )}
    >
      {src ? (
        <>
          {!loaded && (
            <Skeleton className="absolute inset-0 h-full w-full rounded-none" />
          )}
          <Image
            src={src}
            alt={alt}
            fill
            sizes={sizes}
            priority={priority}
            placeholder={blurDataURL ? "blur" : "empty"}
            blurDataURL={blurDataURL}
            onLoad={() => setLoaded(true)}
            style={{ objectPosition }}
            className={cn(
              "object-cover transition-opacity duration-300",
              loaded ? "opacity-100" : "opacity-0"
            )}
          />
        </>
      ) : (
        <ImageIcon
          aria-hidden="true"
          className="h-8 w-8 text-twilight/30"
          strokeWidth={1.5}
        />
      )}
    </div>
  );
}
