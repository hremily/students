import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { UserService } from '../application';
import { UserRepository } from '../infrastructure';
import { buildPagination } from '../../../shared/helpers';

jest.mock('../../../shared/helpers', () => ({
  buildPagination: jest.fn(),
}));

describe('UserService', () => {
  let service: UserService;

  const repoMock = {
    findAll: jest.fn(),
    count: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: UserRepository,
          useValue: repoMock,
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAllUsers', () => {
    it('should return paginated users without search', async () => {
      // fixed: mock pagination helper
      (buildPagination as jest.Mock).mockReturnValue({
        page: 1,
        limit: 10,
        offset: 0,
      });

      const users = [
        {
          id: '1',
          email: 'test1@mail.com',
          name: 'Alice',
          role: 'user',
          speciality: 'CS',
          course_number: 2,
        },
      ];

      repoMock.findAll.mockResolvedValue(users);
      repoMock.count.mockResolvedValue(1);

      const result = await service.findAllUsers({ page: 1, limit: 10 });

      expect(buildPagination).toHaveBeenCalledWith(1, 10);
      expect(repoMock.findAll).toHaveBeenCalledWith({
        where: {},
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          speciality: true,
          course_number: true,
        },
        orderBy: {
          name: 'asc',
        },
        take: 10,
        skip: 0,
      });
      expect(repoMock.count).toHaveBeenCalledWith({
        where: {},
      });
      expect(result).toEqual({
        data: users,
        total: 1,
        limit: 10,
        page: 1,
        nextPage: null,
      });
    });

    it('should return paginated users with search', async () => {
      (buildPagination as jest.Mock).mockReturnValue({
        page: 1,
        limit: 5,
        offset: 0,
      });

      repoMock.findAll.mockResolvedValue([]);
      repoMock.count.mockResolvedValue(0);

      await service.findAllUsers({
        page: 1,
        limit: 5,
        search: 'ivan',
      });

      expect(repoMock.findAll).toHaveBeenCalledWith({
        where: {
          OR: [
            {
              name: {
                contains: 'ivan',
                mode: 'insensitive',
              },
            },
            {
              email: {
                contains: 'ivan',
                mode: 'insensitive',
              },
            },
          ],
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          speciality: true,
          course_number: true,
        },
        orderBy: {
          name: 'asc',
        },
        take: 5,
        skip: 0,
      });

      expect(repoMock.count).toHaveBeenCalledWith({
        where: {
          OR: [
            {
              name: {
                contains: 'ivan',
                mode: 'insensitive',
              },
            },
            {
              email: {
                contains: 'ivan',
                mode: 'insensitive',
              },
            },
          ],
        },
      });
    });

    it('should throw if repository fails', async () => {
      (buildPagination as jest.Mock).mockReturnValue({
        page: 1,
        limit: 10,
        offset: 0,
      });

      repoMock.findAll.mockRejectedValue(new Error('DB error'));

      await expect(
        service.findAllUsers({ page: 1, limit: 10 }),
      ).rejects.toThrow('DB error');
    });
  });

  describe('getUserById', () => {
    it('should return user by id', async () => {
      const user = {
        id: '1',
        email: 'test@mail.com',
        name: 'Ivan',
        grades: [],
        absences: [],
        attendances: [],
      };

      repoMock.findOne.mockResolvedValue(user);

      const result = await service.getUserById('1');

      expect(repoMock.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
        include: {
          grades: true,
          absences: true,
          attendances: true,
        },
      });
      expect(result).toEqual(user);
    });

    it('should throw NotFoundException if user does not exist', async () => {
      repoMock.findOne.mockResolvedValue(null);

      await expect(service.getUserById('404')).rejects.toThrow(
        new NotFoundException('User not found'),
      );
    });
  });

  describe('createUser', () => {
    it('should create user', async () => {
      const dto = {
        email: 'student@example.com',
        name: 'Ivan',
        speciality: 'CS',
        course_number: 2,
        role: 'user',
      };

      const createdUser = { id: '1', ...dto };

      repoMock.create.mockResolvedValue(createdUser);

      const result = await service.createUser(dto as any);

      expect(repoMock.create).toHaveBeenCalledWith({
        data: dto,
      });
      expect(result).toEqual(createdUser);
    });

    it('should throw if create fails', async () => {
      repoMock.create.mockRejectedValue(new Error('Create failed'));

      await expect(
        service.createUser({
          email: 'student@example.com',
          name: 'Ivan',
          speciality: 'CS',
          course_number: 2,
          role: 'user',
        } as any),
      ).rejects.toThrow('Create failed');
    });
  });

  describe('updatedUser', () => {
    it('should update user', async () => {
      const dto = {
        name: 'Updated Name',
      };

      const updatedUser = {
        id: '1',
        email: 'student@example.com',
        name: 'Updated Name',
      };

      repoMock.update.mockResolvedValue(updatedUser);

      const result = await service.updatedUser('1', dto as any);

      expect(repoMock.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: dto,
      });
      expect(result).toEqual(updatedUser);
    });

    it('should throw if update fails', async () => {
      repoMock.update.mockRejectedValue(new Error('Update failed'));

      await expect(service.updatedUser('1', { name: 'New' } as any)).rejects.toThrow(
        'Update failed',
      );
    });
  });

  describe('deleteUser', () => {
    it('should delete user', async () => {
      repoMock.delete.mockResolvedValue(undefined);

      await service.deleteUser('1');

      expect(repoMock.delete).toHaveBeenCalledWith({
        where: { id: '1' },
      });
    });

    it('should throw if delete fails', async () => {
      repoMock.delete.mockRejectedValue(new Error('Delete failed'));

      await expect(service.deleteUser('1')).rejects.toThrow('Delete failed');
    });
  });

  describe('assignSubject', () => {
    it('should assign subject to user', async () => {
      repoMock.update.mockResolvedValue({});

      await service.assignSubject('user-1', 'subject-1');

      expect(repoMock.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: {
          attendances: {
            create: {
              subject_id: 'subject-1',
            },
          },
        },
      });
    });

    it('should throw if assign subject fails', async () => {
      repoMock.update.mockRejectedValue(new Error('Assign subject failed'));

      await expect(service.assignSubject('user-1', 'subject-1')).rejects.toThrow(
        'Assign subject failed',
      );
    });
  });

  describe('assignGrade', () => {
    it('should assign grade to user', async () => {
      repoMock.update.mockResolvedValue({});

      await service.assignGrade('user-1', 90, 'subject-1');

      expect(repoMock.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: {
          grades: {
            create: {
              subject_id: 'subject-1',
              grade: 90,
            },
          },
        },
      });
    });

    it('should throw if assign grade fails', async () => {
      repoMock.update.mockRejectedValue(new Error('Assign grade failed'));

      await expect(
        service.assignGrade('user-1', 90, 'subject-1'),
      ).rejects.toThrow('Assign grade failed');
    });
  });

  describe('assignAbsence', () => {
    it('should assign absence to user', async () => {
      repoMock.update.mockResolvedValue({});

      await service.assignAbsence('user-1', 'subject-1', 'Sick leave');

      expect(repoMock.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: {
          absences: {
            create: {
              subject_id: 'subject-1',
              reason: 'Sick leave',
            },
          },
        },
      });
    });

    it('should throw if assign absence fails', async () => {
      repoMock.update.mockRejectedValue(new Error('Assign absence failed'));

      await expect(
        service.assignAbsence('user-1', 'subject-1', 'Sick leave'),
      ).rejects.toThrow('Assign absence failed');
    });
  });
});