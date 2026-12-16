
import { z } from "zod";

export const sellerApplicationSchema = z.object({
  storeName: z.string().trim().min(2).max(100),
  description: z.string().trim().min(20).max(1000),
  contactEmail: z.string().trim().email().toLowerCase(),
  phone: z.string().trim().min(7).max(20),
  businessAddress: z.string().trim().min(5).max(300),
}).strict();
