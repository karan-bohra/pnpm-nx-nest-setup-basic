import { Test, TestingModule } from '@nestjs/testing';
import { SesTemplateSyncService } from './ses-template-sync.service';

describe('NotificationsService', () => {
  let service: SesTemplateSyncService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SesTemplateSyncService],
    }).compile();

    service = module.get<SesTemplateSyncService>(SesTemplateSyncService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
