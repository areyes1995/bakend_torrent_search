import { Injectable } from '@nestjs/common';
import { CreateTraktvDto } from '../dto/create-traktv.dto';
import { UpdateTraktvDto } from '../dto/update-traktv.dto';

@Injectable()
export class TraktvService {
  create(createTraktvDto: CreateTraktvDto) {
    return 'This action adds a new traktv';
  }

  findAll() {
    return `This action returns all traktv`;
  }

  findOne(id: number) {
    return `This action returns a #${id} traktv`;
  }

  update(id: number, updateTraktvDto: UpdateTraktvDto) {
    return `This action updates a #${id} traktv`;
  }

  remove(id: number) {
    return `This action removes a #${id} traktv`;
  }
}
