import { Test, TestingModule } from '@nestjs/testing';
import { TraktvController } from './traktv.controller';
import { TraktvService } from './services/traktv.service';

describe('TraktvController', () => {
  let controller: TraktvController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TraktvController],
      providers: [TraktvService],
    }).compile();

    controller = module.get<TraktvController>(TraktvController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
