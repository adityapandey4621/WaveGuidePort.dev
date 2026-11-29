import { useEffect } from "react";

const BASE_TITLE = "WaveGuide Analyzer";

/**
 * Synchronizes document.title for the active route.
 * @param {string | undefined} pageTitle
 */
export default function useDocumentTitle(pageTitle) {
  useEffect(() => {
    document.title = pageTitle ? `${pageTitle} · ${BASE_TITLE}` : BASE_TITLE;
  }, [pageTitle]);
}
