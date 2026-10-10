/**
 * How many reviews the website section shows at once.
 *
 * Lives here rather than in lib/actions/reviews.ts because a "use server"
 * module may only export async functions — a constant exported from one
 * fails the build.
 */
export const MAX_FEATURED_REVIEWS = 6;
