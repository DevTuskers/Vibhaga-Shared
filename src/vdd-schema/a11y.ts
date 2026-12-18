/**
 * Advisory a11y completeness — the Phase-4 `validate` surface wants "this figure
 * carries a real accessible name + description" reported per document. Deliberately
 * NOT part of `parseVddDocument` acceptance: the schema keeps `a11y` fully optional
 * (every live figure predates the requirement), so this is a separate lint the caller
 * decides how to surface.
 */

import type { VddIssue } from "./parse.js";
import type { VddDocument } from "./types.js";

/** Returns true if at least one element in the document declares an animation. */
export function hasAnimations(doc: VddDocument): boolean {
  return Array.isArray(doc.elements) && doc.elements.some((el) => el?.animate !== undefined);
}

/**
 * One `VddIssue` per missing-or-blank `a11y` field — `["a11y","title"]` and/or
 * `["a11y","description"]`. "Missing" covers an absent `a11y` object and a non-string
 * or whitespace-only value (blank after `.trim()`).
 */
export function a11yIssues(doc: VddDocument): VddIssue[] {
  const issues: VddIssue[] = [];
  const a11y = doc.a11y as { title?: unknown; description?: unknown } | undefined;
  if (typeof a11y?.title !== "string" || a11y.title.trim() === "") {
    issues.push({
      path: ["a11y", "title"],
      message: "a11y.title: a real title is required",
    });
  }
  if (typeof a11y?.description !== "string" || a11y.description.trim() === "") {
    issues.push({
      path: ["a11y", "description"],
      message: hasAnimations(doc)
        ? "a11y.description: a real description (including what the animation illustrates) is required"
        : "a11y.description: a real description is required",
    });
  }
  return issues;
}
