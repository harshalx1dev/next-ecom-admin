"use client";

import { useEffect, useState } from "react";
import { Button } from "./button";
import { ImagePlus, Trash } from "lucide-react";
import Image from "next/image";
import { CldUploadWidget } from "next-cloudinary";

// Uploads are signed by the API only once a Cloudinary API key is configured; until then they stay unsigned.
const signatureEndpoint = process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY ? "/api/cloudinary/sign" : undefined;

interface ImageUploadProps {
  disabled?: boolean;
  onChange: (value: string) => void;
  onRemove: (value: string) => void;
  value: string[];
}

export const ImageUpload = ({
  disabled,
  onChange,
  onRemove,
  value,
}: ImageUploadProps) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const onUpload = (result: any) => {
    onChange(result.info.secure_url);
  };

  if (!isMounted) return null;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-4">
        {value?.map((url) => (
          <div
            key={url}
            className="border-line group relative size-[168px] overflow-hidden rounded-2xl border"
          >
            <div className="absolute top-2 right-2 z-10">
              <Button
                type="button"
                variant={"destructive"}
                size={"icon"}
                aria-label="Remove image"
                className="size-9 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
                onClick={() => onRemove(url)}
              >
                <Trash className="w-4 h-4" />
              </Button>
            </div>
            <Image
              fill
              className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
              alt="Uploaded image"
              src={url}
            />
          </div>
        ))}
      </div>
      <CldUploadWidget
        onSuccess={onUpload}
        uploadPreset="next_ecom_admin_preset"
        signatureEndpoint={signatureEndpoint}
      >
        {({ open }) => {
          const onClick = () => {
            open();
          };

          return (
            <Button
              type="button"
              disabled={disabled}
              variant={"secondary"}
              onClick={onClick}
            >
              <ImagePlus className="h-4 w-4" />
              Upload an image
            </Button>
          );
        }}
      </CldUploadWidget>
    </div>
  );
};
