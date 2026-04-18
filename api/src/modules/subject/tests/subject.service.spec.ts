import { Test, TestingModule } from '@nestjs/testing';
import { SubjectService } from '../application';
import { SubjectRepository } from '../infrastructure';

describe('SubjectService', () => {
  let service: SubjectService;

  const repoMock = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
    getUsersBySubject: jest.fn(), // fixed: added missing repo method
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SubjectService,
        {
          provide: SubjectRepository,
          useValue: repoMock,
        },
      ],
    }).compile();

    service = module.get<SubjectService>(SubjectService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAllSubjects', () => {
    it('should return all subjects', async () => {
      const subjects = [
        { id: '1', name: 'Math', description: 'Basic' },
        { id: '2', name: 'Physics', description: 'Mechanics' },
      ];

      repoMock.findAll.mockResolvedValue(subjects);

      const result = await service.findAllSubjects();

      expect(repoMock.findAll).toHaveBeenCalled();
      expect(result).toEqual(subjects);
    });

    it('should throw if repo fails', async () => {
      repoMock.findAll.mockRejectedValue(new Error('DB error'));

      await expect(service.findAllSubjects()).rejects.toThrow('DB error');
    });
  });

  describe('getSubjectById', () => {
    it('should return subject', async () => {
      const subject = { id: '1', name: 'Math', description: 'Basic' };

      repoMock.findOne.mockResolvedValue(subject);

      const result = await service.getSubjectById('1');

      expect(repoMock.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
      });
      expect(result).toEqual(subject);
    });

    it('should return null if subject not found', async () => {
      // fixed: your real service returns null instead of throwing NotFoundException
      repoMock.findOne.mockResolvedValue(null);

      const result = await service.getSubjectById('404');

      expect(repoMock.findOne).toHaveBeenCalledWith({
        where: { id: '404' },
      });
      expect(result).toBeNull();
    });
  });

  describe('createSubject', () => {
    it('should create subject', async () => {
      const dto = {
        name: 'Physics',
        description: 'Mechanics',
      };

      const created = { id: '1', ...dto };

      repoMock.create.mockResolvedValue(created);

      const result = await service.createSubject(dto as any);

      expect(repoMock.create).toHaveBeenCalledWith({
        data: dto,
      });
      expect(result).toEqual(created);
    });

    it('should throw if create fails', async () => {
      repoMock.create.mockRejectedValue(new Error('Create failed'));

      await expect(
        service.createSubject({
          name: 'Physics',
          description: 'Mechanics',
        } as any),
      ).rejects.toThrow('Create failed');
    });
  });

  describe('updateSubject', () => {
    it('should update subject', async () => {
      const dto = { name: 'Updated' };
      const updated = { id: '1', name: 'Updated', description: 'Basic' };

      repoMock.update.mockResolvedValue(updated);

      const result = await service.updateSubject('1', dto as any);

      expect(repoMock.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: dto,
      });
      expect(result).toEqual(updated);
    });

    it('should throw if update fails', async () => {
      repoMock.update.mockRejectedValue(new Error('Update failed'));

      await expect(
        service.updateSubject('1', { name: 'Updated' } as any),
      ).rejects.toThrow('Update failed');
    });
  });

  describe('deleteSubject', () => {
    it('should delete subject', async () => {
      repoMock.delete.mockResolvedValue(undefined);

      await service.deleteSubject('1');

      expect(repoMock.delete).toHaveBeenCalledWith({
        where: { id: '1' },
      });
    });

    it('should throw if delete fails', async () => {
      repoMock.delete.mockRejectedValue(new Error('Delete failed'));

      await expect(service.deleteSubject('1')).rejects.toThrow('Delete failed');
    });
  });

  describe('getUsersBySubject', () => {
    it('should return mapped users from attendances', async () => {
      const attendances = [
        {
          subject_id: '1',
          user: {
            id: 'u1',
            name: 'Ivan',
            email: 'ivan@mail.com',
          },
        },
        {
          subject_id: '1',
          user: {
            id: 'u2',
            name: 'Olena',
            email: 'olena@mail.com',
          },
        },
      ];

      repoMock.getUsersBySubject.mockResolvedValue(attendances);

      const result = await service.getUsersBySubject('1');

      expect(repoMock.getUsersBySubject).toHaveBeenCalledWith('1');
      expect(result).toEqual([
        {
          id: 'u1',
          name: 'Ivan',
          email: 'ivan@mail.com',
        },
        {
          id: 'u2',
          name: 'Olena',
          email: 'olena@mail.com',
        },
      ]);
    });

    it('should throw if getUsersBySubject fails', async () => {
      repoMock.getUsersBySubject.mockRejectedValue(
        new Error('Get users failed'),
      );

      await expect(service.getUsersBySubject('1')).rejects.toThrow(
        'Get users failed',
      );
    });
  });

  describe('countSubjects', () => {
    it('should return count', async () => {
      repoMock.count.mockResolvedValue(5);

      const result = await service.countSubjects({});

      expect(repoMock.count).toHaveBeenCalledWith({});
      expect(result).toBe(5);
    });

    it('should throw if count fails', async () => {
      repoMock.count.mockRejectedValue(new Error('Count failed'));

      await expect(service.countSubjects({})).rejects.toThrow('Count failed');
    });
  });
});