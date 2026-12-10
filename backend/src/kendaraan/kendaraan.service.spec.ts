import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { KendaraanService } from './kendaraan.service.js';

const createPrismaMock = () => ({
  kendaraan: {
    count: vi.fn().mockResolvedValue(0),
    findMany: vi.fn().mockResolvedValue([]),
  },
  $transaction: vi.fn((queries: Promise<unknown>[]) => Promise.all(queries)),
});

describe('KendaraanService', () => {
  let service: KendaraanService;
  let prisma: ReturnType<typeof createPrismaMock>;

  beforeEach(async () => {
    prisma = createPrismaMock();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        KendaraanService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<KendaraanService>(KendaraanService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('applies pagination and search to the kendaraan query', async () => {
    prisma.kendaraan.count.mockResolvedValue(21);
    prisma.kendaraan.findMany.mockResolvedValue([]);

    const result = await service.findAll({
      page: 2,
      limit: 10,
      search: 'B 1234',
    });

    const where = {
      OR: [
        { plat_nomor: { contains: 'B 1234' } },
        { pemilik: { contains: 'B 1234' } },
      ],
    };
    expect(prisma.kendaraan.count).toHaveBeenCalledWith({ where });
    expect(prisma.kendaraan.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where, skip: 10, take: 10 }),
    );
    expect(result).toMatchObject({
      data: [],
      pagination: { total: 21, page: 2, limit: 10, total_pages: 3 },
    });
  });
});
