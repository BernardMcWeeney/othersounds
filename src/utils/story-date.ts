/** The original publication date is set for stories brought over from the old site. */
export function getStoryDate(story: { original_date?: Date | string | null; publishedAt?: Date | null }) {
	const original = story.original_date && new Date(story.original_date);
	return original && Number.isFinite(original.valueOf()) ? original : story.publishedAt;
}
