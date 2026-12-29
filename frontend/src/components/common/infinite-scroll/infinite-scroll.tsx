"use client";

import { Loader2 } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";

export type InfiniteScrollProps = {
  hasNextPage: boolean;
  isFetching: boolean;
  onLoadMore: () => Promise<unknown>;
  error?: string;
  automatic?: boolean;
  root?: Element | null;
  emptyLabel?: string;
};

export default function InfiniteScroll({
  hasNextPage,
  isFetching,
  onLoadMore,
  error,
  automatic = true,
  root = null,
  emptyLabel = "All records loaded.",
}: InfiniteScrollProps) {
  const sentinel = useRef<HTMLDivElement>(null);
  const inFlight = useRef(false);

  const loadMore = useCallback(async () => {
    if (!hasNextPage || isFetching || inFlight.current) {
      return;
    }

    inFlight.current = true;
    try {
      await onLoadMore();
    } finally {
      inFlight.current = false;
    }
  }, [hasNextPage, isFetching, onLoadMore]);

  useEffect(() => {
    if (
      !automatic ||
      error ||
      !hasNextPage ||
      isFetching ||
      !sentinel.current ||
      typeof IntersectionObserver === "undefined"
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          // Query exposes failure state for parent display & manual retry.
          void loadMore().catch(() => undefined);
        }
      },
      { root, rootMargin: "200px" },
    );

    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [automatic, error, hasNextPage, isFetching, loadMore, root]);

  if (!hasNextPage) {
    return (
      <p
        role="status"
        className="py-4 text-center text-xs font-semibold text-slate-400"
      >
        {emptyLabel}
      </p>
    );
  }

  return (
    <div ref={sentinel} className="flex flex-col items-center gap-3 py-6">
      {error && (
        <p role="alert" className="text-xs font-semibold text-red-600">
          {error}
        </p>
      )}
      <Button
        type="button"
        variant="outline"
        disabled={isFetching}
        onClick={() => {
          void loadMore().catch(() => undefined);
        }}
      >
        {isFetching ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-600" />
            <span>Loading...</span>
          </>
        ) : error ? (
          "Try again"
        ) : (
          "Load more"
        )}
      </Button>
    </div>
  );
}
