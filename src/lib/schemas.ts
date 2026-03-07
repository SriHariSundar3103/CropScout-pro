
import { z } from 'zod';

export const SoilCharacteristicSchema = z.object({
    characteristic: z.string().describe("The name of the observed characteristic (e.g., 'Good Porosity', 'Rich in Organic Matter')."),
    description: z.string().describe("A brief explanation of what this characteristic means for the soil."),
    isPositive: z.boolean().describe("Whether this characteristic is generally positive for agriculture."),
});
export type SoilCharacteristic = z.infer<typeof SoilCharacteristicSchema>;
