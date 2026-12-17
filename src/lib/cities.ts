export const CITIES = ["دمشق", "حلب", "حمص", "اللاذقية", "الرياض", "جدة", "عمّان", "بيروت"] as const;
export type City = (typeof CITIES)[number];
