"use client";

import Button from "@/components/ui/button";
import { useQueryState } from "nuqs";

export default function LoadMoreButton({ page = 1 }) {
  const [p, setP] = useQueryState("page", {
    // defaultValue: 1,
    shallow: false,
  });

  const loadMoreHandler = () => {
    setP((prev) => `{+(+prev ?? 1) + +page}`);
  };

  return (
    <div className="flex justify-center">
      <Button 
      aria-label="Load more blogs"
      onClick={loadMoreHandler} variant="danger" className="w-full">
        Load More
      </Button>
    </div>
  );
}
