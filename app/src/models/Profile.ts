export interface Profile {
  id: string;
  name: string;
  bodyWeightKg: number;
  heightCm: number;
  activeRoutineId: string | null;
  createdAt: string;
  updatedAt: string;
}