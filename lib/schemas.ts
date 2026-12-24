// The rules for every form, matching the server's src/schemas.ts. Checking here
// gives an instant answer while typing; the server checks everything again,
// because a request can always be sent without this page.
import { z } from "zod";

const name = z.string().trim().min(2, "Use at least 2 characters").max(80, "Use at most 80 characters");
const email = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Enter your email")
  .max(254, "This email is too long")
  .email("Enter an email like you@example.com");

export const registerSchema = z.object({
  name,
  email,
  password: z.string().min(6, "Use at least 6 characters").max(72, "Use at most 72 characters"),
  role: z.enum(["USER", "OWNER"]),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password").max(200),
});

export const turfSchema = z.object({
  name,
  location: z.string().trim().min(2, "Enter the area and city").max(120, "Use at most 120 characters"),
  description: z.string().trim().min(5, "Write at least 5 characters").max(2000, "Use at most 2000 characters"),
  // An input always holds text. This turns "1200" into the number 1200.
  pricePerHour: z
    .string()
    .trim()
    .regex(/^\d+$/, "Use a whole number of taka")
    .transform(Number)
    .pipe(z.number().min(50, "The lowest price is ৳50").max(100000, "The highest price is ৳1,00,000")),
  categoryId: z.string().uuid("Choose a sport"),
  // Only a link is saved, not a file. Empty means no photo.
  image: z
    .string()
    .trim()
    .max(2000, "This link is too long")
    .refine(
      (link) => link === "" || (link.startsWith("https://") && URL.canParse(link)),
      "Enter a full link that starts with https://",
    ),
});

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(2, "Write a few words").max(1000, "Use at most 1000 characters"),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Use at least 2 characters").max(40, "Use at most 40 characters"),
});

// The home page filters live in the URL, which anyone can edit. A value that
// makes no sense falls back to its default instead of breaking the page.
export const filterSchema = z.object({
  search: z.string().trim().max(100).catch(""),
  category: z.string().uuid().catch(""),
  maxPrice: z.string().regex(/^\d{1,6}$/).catch(""),
  sort: z.enum(["newest:desc", "price:asc", "price:desc"]).catch("newest:desc"),
  page: z.coerce.number().int().min(1).max(10000).catch(1),
});

export type RegisterInput = z.infer<typeof registerSchema>;
