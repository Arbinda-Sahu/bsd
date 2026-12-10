import { dateInputToUtcNoon } from "./india";
import { cloudinaryUrl } from "./ids";

export function parseEventBody(b: Record<string, unknown>) {
  const title = String(b.title ?? "").trim();
  if (title.length < 3 || title.length > 160) return { error: "Enter an event title (3–160 characters)." };
  const eventDate = dateInputToUtcNoon(String(b.eventDate ?? ""));
  if (!eventDate) return { error: "Enter a valid event date." };
  const venue = String(b.venue ?? "").trim();
  if (venue.length < 2 || venue.length > 200) return { error: "Enter the venue." };
  const organizerName = String(b.organizerName ?? "").trim();
  if (organizerName.length < 2 || organizerName.length > 200) return { error: "Enter the chief organiser name(s)." };
  const totalCollected = Number(b.totalCollected ?? 0);
  if (!Number.isFinite(totalCollected) || totalCollected < 0 || totalCollected > 100000000) {
    return { error: "Enter a valid amount collected." };
  }
  let bannerUrl: string | null = null;
  if (b.bannerUrl) {
    bannerUrl = cloudinaryUrl(b.bannerUrl);
    if (!bannerUrl) return { error: "Upload the banner to Cloudinary and try again." };
  }
  return {
    data: {
      title,
      eventDate,
      venue,
      organizerName,
      totalCollected,
      expenseDetails: String(b.expenseDetails ?? "").trim().slice(0, 4000) || null,
      description: String(b.description ?? "").trim().slice(0, 4000) || null,
      bannerUrl,
      isPublished: Boolean(b.isPublished),
    },
  };
}
