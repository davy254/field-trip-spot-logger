import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types';
import { Role } from '../generated/prisma/client';
import type { PrismaService } from '../prisma/prisma.service';
import { VisitsService } from './visits.service';

function createPrismaMock() {
  return {
    spot: { findUnique: jest.fn() },
    visit: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };
}

describe('VisitsService', () => {
  let prisma: ReturnType<typeof createPrismaMock>;
  let service: VisitsService;

  const admin: AuthUser = { id: 1, email: 'admin@test', role: Role.ADMIN };
  const owner: AuthUser = { id: 2, email: 'owner@test', role: Role.EXPLORER };
  const stranger: AuthUser = { id: 3, email: 'stranger@test', role: Role.EXPLORER };

  beforeEach(() => {
    prisma = createPrismaMock();
    service = new VisitsService(prisma as unknown as PrismaService);
  });

  describe('create', () => {
    const dto = { rating: 5, note: 'Nice' };

    it('throws NotFoundException when the spot does not exist', async () => {
      prisma.spot.findUnique.mockResolvedValue(null);

      await expect(service.create(7, dto, owner.id)).rejects.toThrow(NotFoundException);
      expect(prisma.visit.create).not.toHaveBeenCalled();
    });

    it('throws ConflictException when the user already logged a visit', async () => {
      prisma.spot.findUnique.mockResolvedValue({ id: 7 });
      prisma.visit.findUnique.mockResolvedValue({ id: 1 });

      await expect(service.create(7, dto, owner.id)).rejects.toThrow(ConflictException);
      expect(prisma.visit.create).not.toHaveBeenCalled();
    });

    it('takes the spot from the URL and the user from the token', async () => {
      prisma.spot.findUnique.mockResolvedValue({ id: 7 });
      prisma.visit.findUnique.mockResolvedValue(null);
      prisma.visit.create.mockResolvedValue({ id: 1 });

      await service.create(7, dto, owner.id);

      expect(prisma.visit.create).toHaveBeenCalledWith({
        data: { rating: 5, note: 'Nice', spotId: 7, userId: owner.id },
      });
    });
  });

  describe('update', () => {
    beforeEach(() => {
      prisma.visit.findUnique.mockResolvedValue({ id: 5, userId: owner.id });
      prisma.visit.update.mockResolvedValue({ id: 5, rating: 4 });
    });

    it('lets the owner edit their visit', async () => {
      await service.update(5, { rating: 4 }, owner);

      expect(prisma.visit.update).toHaveBeenCalledWith({
        where: { id: 5 },
        data: { rating: 4 },
      });
    });

    it('forbids an admin from editing someone else’s visit', async () => {
      await expect(service.update(5, { rating: 1 }, admin)).rejects.toThrow(
        ForbiddenException,
      );
      expect(prisma.visit.update).not.toHaveBeenCalled();
    });

    it('forbids another explorer', async () => {
      await expect(service.update(5, { rating: 1 }, stranger)).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe('remove', () => {
    beforeEach(() => {
      prisma.visit.findUnique.mockResolvedValue({ id: 5, userId: owner.id });
      prisma.visit.delete.mockResolvedValue({ id: 5 });
    });

    it('lets the owner delete their visit', async () => {
      await service.remove(5, owner);

      expect(prisma.visit.delete).toHaveBeenCalledWith({ where: { id: 5 } });
    });

    it('lets an admin delete any visit (moderation)', async () => {
      await service.remove(5, admin);

      expect(prisma.visit.delete).toHaveBeenCalledWith({ where: { id: 5 } });
    });

    it('forbids another explorer', async () => {
      await expect(service.remove(5, stranger)).rejects.toThrow(ForbiddenException);
      expect(prisma.visit.delete).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when the visit does not exist', async () => {
      prisma.visit.findUnique.mockResolvedValue(null);

      await expect(service.remove(5, owner)).rejects.toThrow(NotFoundException);
    });
  });
});