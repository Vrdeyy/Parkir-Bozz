import { Test, TestingModule } from '@nestjs/testing';
import { KendaraanService } from './kendaraan.service.js';
import { KendaraanController } from './kendaraan.controller.js';

describe('KendaraanController', () => {
  let controller: KendaraanController;
  const kendaraanService = { findAll: vi.fn() };

  beforeEach(async () => {
    kendaraanService.findAll.mockReset();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [KendaraanController],
      providers: [{ provide: KendaraanService, useValue: kendaraanService }],
    }).compile();

    controller = module.get<KendaraanController>(KendaraanController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('passes query filters to the service', () => {
    const filter = { page: 2, limit: 10, search: 'B 1234' };

    controller.findAll(filter);

    expect(kendaraanService.findAll).toHaveBeenCalledWith(filter);
  });
});
