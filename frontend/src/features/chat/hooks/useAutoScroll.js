import { useLayoutEffect, useRef } from "react";

/** Keeps a scroll container pinned to the bottom when content changes.
 * @param {unknown} dependency Value that changes when new content arrives.
 * @returns {import("react").RefObject<HTMLDivElement>} Ref for the end marker.
 * @throws {never} Does not throw.
 */
export function useAutoScroll(dependency) {
  const scrollRef = useRef(null);
  useLayoutEffect(() => {
    const element = scrollRef.current;
    element?.scrollTo({ top: element.scrollHeight, behavior: "smooth" });
  }, [dependency]);
  return scrollRef;
}
