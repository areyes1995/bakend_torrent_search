import { Test, TestingModule } from '@nestjs/testing';
import { TraktvService } from './services/traktv.service';

describe('TraktvService', () => {
  let service: TraktvService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TraktvService],
    }).compile();

    service = module.get<TraktvService>(TraktvService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
