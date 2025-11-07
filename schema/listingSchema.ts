import { z } from 'zod';

// Base schema with common fields for both parent and surrogate listings
const baseListingSchema = z.object({
  id: z.string().optional(),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  country: z.string().min(1, "Country is required"),
  state: z.string().min(1, "State is required"),
  surrogacyType: z.string().min(1, "Surrogacy type is required"),
  relationshipStatus: z.enum(["SINGLE", "MARRIED", "IN_RELATIONSHIP"], {
    errorMap: () => ({ message: "Relationship status is required" }),
  }),
  hasChildren: z.boolean({
    required_error: "Please specify if they have children",
  }),
  about: z.string().optional(),
});

// Parent-specific schema
export const parentListingSchema = baseListingSchema.extend({
  surrogateLocation: z.string().min(1, "Surrogate location is required"),
  whenPlan: z.string().min(1, "When plan is required"),
  isFirstSurrogacy: z.boolean({
    required_error: "Please specify if this is their first surrogacy",
  }),
  hasFrozenEmbryos: z.boolean({
    required_error: "Please specify if they have frozen embryos",
  }),
  travelWillingness: z.boolean({
    required_error: "Please specify if they are willing to travel",
  }),
});

// Surrogate-specific schema
export const surrogateListingSchema = baseListingSchema.extend({
  intendedParentsLocation: z.string().min(1, "Intended parents location is required"),
  whenPlan: z.string().min(1, "When plan is required"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  height: z.string().min(1, "Height is required"),
  weight: z.string().min(1, "Weight is required"),
  helpWillingness: z.string().min(1, "Help willingness is required"),
  isFirstSurrogacy: z.boolean({
    required_error: "Please specify if this is their first surrogacy",
  }),
  travelWillingness: z.boolean({
    required_error: "Please specify if they are willing to travel",
  }),
});

// Combined schema that handles both types
export const listingSchema = z.discriminatedUnion('memberType', [
  z.object({
    memberType: z.literal('PARENT'),
  }).merge(parentListingSchema),
  z.object({
    memberType: z.literal('SURROGATE'),
  }).merge(surrogateListingSchema),
]);

// Types derived from the schemas
export type ParentListing = z.infer<typeof parentListingSchema>;
export type SurrogateListing = z.infer<typeof surrogateListingSchema>;
export type Listing = z.infer<typeof listingSchema>; 