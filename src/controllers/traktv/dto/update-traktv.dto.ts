import { PartialType } from '@nestjs/swagger';
import { CreateTraktvDto } from './create-traktv.dto';

export class UpdateTraktvDto extends PartialType(CreateTraktvDto) {}
