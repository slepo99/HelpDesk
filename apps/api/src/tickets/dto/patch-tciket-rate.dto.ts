import { IsInt, Max, Min } from "class-validator";

export class PatchRateRequest {
    @IsInt()
    @Min(1)
    @Max(5)
    rate: number
}