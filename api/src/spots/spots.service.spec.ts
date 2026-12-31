import { ForbiddenException, NotFoundException } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types';
import { Role } from '../generated/prisma/client';
import type { PrismaService } from '../prisma/prisma.service';
import { SpotsService } from './spots.service';

function createPrismaMock() {
  return {
    spot: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    category: { findUnique: jest.fn() },
    user: { findUnique: jest.fn() },
    visit: { aggregate: jest.fn() },
    $transaction: jest.fn(),
  };
}

describe('SpotsService', () => {
  let prisma: ReturnType<typeof createPrismaMock>;
  let service: SpotsService;

  const admin: AuthUser = { id: 1, email: 'admin@test', role: Role.ADMIN };
  const owner: AuthUser = { id: 2, email: 'owner@test', role: Role.EXPLORER };
  const stranger: AuthUser = { id: 3, email: 'stranger@test', role: Role.EXPLORER };

  beforeEach(() => {
    prisma = createPrismaMock();
    // findAll passes an array of queries; resolve them like Prisma would
    prisma.$transaction.mockImplementation((queries: unknown[]) =>
      Promise.all(queries),
    );
    service = new SpotsService(prisma as unknown as PrismaService);
  });

  describe('findOne', () => {
    it('throws NotFoundException when the spot does not exist', async () => {
      prisma.spot.findUnique.mockResolvedValue(null);

      await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    });

    it('adds the average rating and visit count', async () => {
      prisma.spot.findUnique.mockResolvedValue({ id: 1, name: 'Spot' });
      prisma.visit.aggregate.mockResolvedValue({
        _avg: { rating: 4.5 },
        _count: { rating: 2 },
      });

      const result = await service.findOne(1);

      expect(result).toMatchObject({ averageRating: 4.5, visitCount: 2 });
    });

    it('reports a null average when there are no visits', async () => {
      prisma.spot.findUnique.mockResolvedValue({ id: 1, name: 'Spot' });
      prisma.visit.aggregate.mockResolvedValue({
        _avg: { rating: null },
        _count: { rating: 0 },
      });

      const result = await service.findOne(1);

      expect(result.averageRating).toBeNull();
      expect(result.visitCount).toBe(0);
    });
  });

  describe('findAll', () => {
    beforeEach(() => {
      prisma.spot.findMany.mockResolvedValue([]);
      prisma.spot.count.mockResolvedValue(0);
    });

    it('clamps page to at least 1 and limit to at most 100', async () => {
      const result = await service.findAll({ page: 0, limit: 1000 });

      expect(prisma.spot.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 0, take: 100 }),
      );
      expect(result.meta).toEqual({ total: 0, page: 1, limit: 100, totalPages: 0 });
    });

    it('skips the right number of rows on later pages', async () => {
      await service.findAll({ page: 3, limit: 5 });

      expect(prisma.spot.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 10, take: 5 }),
      );
    });

    it('combines the category filter and a case-insensitive search', async () => {
      await service.findAll({ categoryId: 4, search: 'forest', page: 1, limit: 9 });

      const args = prisma.spot.findMany.mock.calls[0][0];
      expect(args.where).toEqual({
        categoryId: 4,
        OR: [
          { name: { contains: 'forest', mode: 'insensitive' } },
          { description: { contains: 'forest', mode: 'insensitive' } },
        ],
      });
    });

    it('computes totalPages from the filtered total', async () => {
      prisma.spot.count.mockResolvedValue(16);

      const result = await service.findAll({ page: 1, limit: 9 });

      expect(result.meta.totalPages).toBe(2);
    });
  });

  describe('create', () => {
    const dto = { name: 'New spot', latitude: -1.3, longitude: 36.8, categoryId: 1 };

    it('throws NotFoundException when the category does not exist', async () => {
      prisma.category.findUnique.mockResolvedValue(null);

      await expect(service.create(dto, owner.id)).rejects.toThrow(NotFoundException);
      expect(prisma.spot.create).not.toHaveBeenCalled();
    });

    it('takes the creator from the argument, not from the body', async () => {
      prisma.category.findUnique.mockResolvedValue({ id: 1 });
      prisma.user.findUnique.mockResolvedValue({ id: owner.id });
      prisma.spot.create.mockResolvedValue({ id: 10 });

      await service.create(dto, owner.id);

      expect(prisma.spot.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ createdById: owner.id }),
        }),
      );
    });
  });

  describe('update', () => {
    beforeEach(() => {
      prisma.spot.findUnique.mockResolvedValue({ id: 10, createdById: owner.id });
      prisma.spot.update.mockResolvedValue({ id: 10 });
    });

    it('lets the owner edit their spot', async () => {
      await service.update(10, { name: 'Renamed' }, owner);

      expect(prisma.spot.update).toHaveBeenCalled();
    });

    it('lets an admin edit any spot', async () => {
      await service.update(10, { name: 'Renamed' }, admin);

      expect(prisma.spot.update).toHaveBeenCalled();
    });

    it('forbids another explorer', async () => {
      await expect(service.update(10, { name: 'Hijack' }, stranger)).rejects.toThrow(
        ForbiddenException,
      );
      expect(prisma.spot.update).not.toHaveBeenCalled();
    });

    it('checks that a new category exists', async () => {
      prisma.category.findUnique.mockResolvedValue(null);

      await expect(service.update(10, { categoryId: 99 }, owner)).rejects.toThrow(
        NotFoundException,
      );
      expect(prisma.spot.update).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    beforeEach(() => {
      prisma.spot.findUnique.mockResolvedValue({ id: 10, createdById: owner.id });
      prisma.spot.delete.mockResolvedValue({ id: 10 });
    });

    it('lets the owner delete their spot', async () => {
      await service.remove(10, owner);

      expect(prisma.spot.delete).toHaveBeenCalledWith({ where: { id: 10 } });
    });

    it('lets an admin delete any spot', async () => {
      await service.remove(10, admin);

      expect(prisma.spot.delete).toHaveBeenCalledWith({ where: { id: 10 } });
    });

    it('forbids another explorer', async () => {
      await expect(service.remove(10, stranger)).rejects.toThrow(ForbiddenException);
      expect(prisma.spot.delete).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when the spot does not exist', async () => {
      prisma.spot.findUnique.mockResolvedValue(null);

      await expect(service.remove(10, owner)).rejects.toThrow(NotFoundException);
    });
  });
});