"use client";

import React from "react";

import { useSecureDocumentUrlQuery } from "@/hooks/use-upload";

interface ProtectedImageProps {
  fileKey: string;
  alt: string;
  className?: string;
}

const ProtectedImage: React.FC<ProtectedImageProps> = ({
  fileKey,
  alt,
  className = "",
}) => {
  const { data: url, isError } = useSecureDocumentUrlQuery(fileKey);

  if (isError) {
    return (
      <div
        className={`bg-slate-200 flex items-center justify-center text-red-500 text-[10px] text-center p-1 ${className}`}
      >
        Load Error
      </div>
    );
  }
  if (!url) {
    return <div className={`bg-slate-200 animate-pulse ${className}`} />;
  }
  return <img src={url} alt={alt} className={className} />;
};

export default ProtectedImage;
