"use client";

import Image from "next/image";
import { useState } from "react";

export default function ProductGallery({
  images,
  productName,
}: {
  images: string[];
  productName: string;
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selectedImage = images[selectedIndex];

  return (
    <div className="product-gallery">
      <div className="product-gallery__main">
        {selectedImage ? (
          <Image
            key={selectedImage}
            className="product-gallery__photo"
            src={selectedImage}
            alt={`${productName} — image ${selectedIndex + 1} of ${images.length}`}
            fill
            unoptimized
            sizes="(max-width: 760px) 100vw, 50vw"
            priority
          />
        ) : (
          <p className="product-gallery__empty">No product images yet.</p>
        )}
        {images.length > 0 && (
          <span className="product-gallery__count">
            {String(selectedIndex + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
          </span>
        )}
      </div>
      {images.length > 1 && (
        <div className="product-gallery__thumbnails" aria-label="Product images">
          {images.map((image, index) => (
            <button
              className={`product-gallery__thumbnail${index === selectedIndex ? " is-selected" : ""}`}
              key={`${image}-${index}`}
              type="button"
              aria-label={`Show image ${index + 1} of ${images.length}`}
              aria-pressed={index === selectedIndex}
              onClick={() => setSelectedIndex(index)}
            >
              <Image src={image} alt="" fill unoptimized sizes="5rem" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
