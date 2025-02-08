"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { cn, Image } from "@/app/lib/utils"

export const LayoutGrid = ({ images, colSpan }: { images: Image[], colSpan: number[] }) => {
  const [selected, setSelected] = useState<Image | null>(null);
  const [lastSelected, setLastSelected] = useState<Image | null>(null);

  const handleClick = (image: Image): void => {
    setLastSelected(selected);
    setSelected(image);
  };

  const handleOutsideClick = (): void => {
    setLastSelected(selected);
    setSelected(null);
  };

  return (
    <div className="w-full h-full grid grid-cols-4 max-w-7xl mx-auto gap-3 relative">
      {images.map((image, i) => (
        <div key={i} className={"col-span-" + colSpan[i]}>
          <motion.div
            onClick={() => handleClick(image)}
            className={cn(
              "relative overflow-hidden",
              selected?.id === image.id
                ? "rounded-2xl cursor-pointer absolute inset-0 h-2/3 w-full md:w-3/4 m-auto z-50 flex justify-center items-center flex-wrap flex-col"
                : lastSelected?.id === image.id
                  ? "z-40 bg-white rounded-2xl h-full w-full"
                  : "bg-white rounded-2xl h-full w-full"
            )}
            layoutId={`card-${image.id}`}
          >
            <ImageComponent image={image} />
          </motion.div>
        </div>
      ))}
      <motion.div
        onClick={handleOutsideClick}
        className={cn(
          "absolute h-full w-full left-0 top-0 bg-white opacity-10 z-10",
          selected?.id ? "pointer-events-auto" : "pointer-events-none"
        )}
        animate={{ opacity: selected?.id ? 0.3 : 0 }}
      />
    </div>
  );
};

const ImageComponent = ({ image }: { image: Image }) => {
  return (
    <motion.img
      layoutId={`image-${image.id}-image`}
      src={"/" + image.imageUrl}
      className="object-cover absolute inset-0 h-full w-full transition duration-200"
    />
  );
};