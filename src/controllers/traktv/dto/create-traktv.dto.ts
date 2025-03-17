import { IsString, MinLength } from "class-validator";

export class SearchParamDto {
    @IsString()
    @MinLength(2)
    search: string
}