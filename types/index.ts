import { z } from 'zod';

export type ISelectedItem = {
  value: string;
  label: string;
  isoCode?: string;
}

// Shared enums for all profile types
export const relationshipStatusEnum = z.enum(["SINGLE", "MARRIED", "IN_RELATIONSHIP"]);
export const surrogacyTypeEnum = z.enum(["GESTATIONAL", "TRADITIONAL", "BOTH"]);
export const helpWillingnessEnum = z.enum(["ALL", "HETEROSEXUAL", "GAY", "LESBIAN", "FAMILY_EQUALITY", "SINGLE_WOMAN"]);
export const whenPlanEnum = z.enum(["NOW", "THIS_YEAR", "NEXT_YEAR", "UNKNOWN"]);
export const roleEnum = z.enum(["PARENT", "SURROGATE", "AGENCY", "AGENCY_CLIENT"]);

// Common fields shared across multiple profile types
const commonProfileFields = {
  firstName: z.string().min(1, "First name is required").max(50),
  lastName: z.string().min(1, "Last name is required").max(50),
  country: z.string().min(1, "Country is required"),
  state: z.string().min(1, "State is required"),
  relationshipStatus: relationshipStatusEnum,
  hasChildren: z.boolean(),
  travelWillingness: z.boolean(),
  avatar: z.string(),
};

// Common surrogacy fields shared between parent and surrogate
const surrogacyFields = {
  surrogacyType: surrogacyTypeEnum,
  isFirstSurrogacy: z.boolean(),
  isAgencyInvolved: z.boolean(),
}

// Parent profile schema
export const parentProfileSchema = z.object({
  ...commonProfileFields,
  ...surrogacyFields,
  surrogateLocation: z.string(),
  hasFrozenEmbryos: z.boolean(),
});

// Surrogate profile schema
export const surrogateProfileSchema = z.object({
  ...commonProfileFields,
  ...surrogacyFields,
  dateOfBirth: z.string(),
  height: z.string(),
  weight: z.string(),
  whenPlan: whenPlanEnum,
  intendedParentsLocation: z.string(),
  helpWillingness: helpWillingnessEnum,
});

// Agency profile schema
export const agencyProfileSchema = z.object({
  role: z.literal('AGENCY'),
  name: z.string().min(1, "Agency name is required").max(100),
  country: z.string().min(1, "Country is required"),
  state: z.string().min(1, "State is required"),
  group: z.string(),
  services: z.array(z.string()),
  matching: z.number(),
  journey: z.number(),
  membership: z.array(z.string()),
  avatar: z.string(),
});

// Create a union type for all profile types
export const profileSchema = z.discriminatedUnion('role', [
  z.object({ role: z.literal('PARENT'), profile: parentProfileSchema }),
  z.object({ role: z.literal('SURROGATE'), profile: surrogateProfileSchema }),
  z.object({ role: z.literal('AGENCY'), profile: agencyProfileSchema }),
]);

