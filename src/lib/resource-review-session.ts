interface ResourceReviewSessionEntry {
  token: string;
  editableUntil: string;
}

function getStorageKey(slug: string, reviewId: string) {
  return `spc:resource-review:${slug}:${reviewId}`;
}

export function saveResourceReviewSession(
  slug: string,
  reviewId: string,
  token: string,
  editableUntil: string | null,
) {
  if (typeof window === "undefined" || !editableUntil) return;

  try {
    window.sessionStorage.setItem(
      getStorageKey(slug, reviewId),
      JSON.stringify({ token, editableUntil } satisfies ResourceReviewSessionEntry),
    );
  } catch {
    // Session storage is optional; the review remains accessible through its original link.
  }
}

export function getResourceReviewSession(
  slug: string,
  reviewId: string,
): ResourceReviewSessionEntry | null {
  if (typeof window === "undefined") return null;

  const key = getStorageKey(slug, reviewId);
  try {
    const stored = window.sessionStorage.getItem(key);
    if (!stored) return null;

    const value: unknown = JSON.parse(stored);
    const editableUntil =
      typeof value === "object" && value !== null && "editableUntil" in value
        ? Date.parse(String(value.editableUntil))
        : Number.NaN;
    if (
      typeof value !== "object" ||
      value === null ||
      !("token" in value) ||
      typeof value.token !== "string" ||
      !("editableUntil" in value) ||
      typeof value.editableUntil !== "string" ||
      !Number.isFinite(editableUntil) ||
      editableUntil <= Date.now()
    ) {
      window.sessionStorage.removeItem(key);
      return null;
    }

    return { token: value.token, editableUntil: value.editableUntil };
  } catch {
    try {
      window.sessionStorage.removeItem(key);
    } catch {
      // Session storage is optional.
    }
    return null;
  }
}

export function removeResourceReviewSession(slug: string, reviewId: string) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(getStorageKey(slug, reviewId));
  } catch {
    // Session storage is optional.
  }
}
