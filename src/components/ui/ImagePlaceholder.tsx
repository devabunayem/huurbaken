import Image from "next/image";
import { Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImagePlaceholderProps {
  src?: string;
  alt: string;
  aspect?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

export function ImagePlaceholder({
  src,
  alt,
  aspect,
  className,
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority = false,
}: ImagePlaceholderProps) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden bg-cyan-100",
        aspect,
        className
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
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
