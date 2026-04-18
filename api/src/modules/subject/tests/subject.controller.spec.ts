import { Test, TestingModule } from '@nestjs/testing';
import { SubjectController } from '../infrastructure';
import { SubjectService } from '../application';

describe('SubjectController', () => {
  let controller: SubjectController;

  const serviceMock = {
    findAllSubjects: jest.fn(),
    getSubjectById: jest.fn(),
    createSubject: jest.fn(),
    updateSubject: jest.fn(),
    deleteSubject: jest.fn(),
    getUsersBySubject: jest.fn(),
    countSubjects: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [SubjectController],
      providers: [
        {
          provide: SubjectService,
          useValue: serviceMock,
        },
      ],
    }).compile();

    controller = module.get<SubjectController>(SubjectController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getAllSubjects', () => {
    it('should return all subjects', async () => {
      const subjects = [{ id: '1', name: 'Math' }];
      serviceMock.findAllSubjects.mockResolvedValue(subjects);

      const result = await controller.getAllSubjects({});

      expect(serviceMock.findAllSubjects).toHaveBeenCalled();
      expect(result).toEqual(subjects);
    });
  });

  describe('getSubject', () => {
    it('should return subject by id', async () => {
      const subject = { id: '1', name: 'Math' };
      serviceMock.getSubjectById.mockResolvedValue(subject);

      const result = await controller.getSubject('1');

      expect(serviceMock.getSubjectById).toHaveBeenCalledWith('1');
      expect(result).toEqual(subject);
    });
  });

  describe('createSubject', () => {
    it('should create subject', async () => {
      const dto = { name: 'Math', description: 'Basic' };
      const created = { id: '1', ...dto };

      serviceMock.createSubject.mockResolvedValue(created);

      const result = await controller.createSubject(dto as any);

      expect(serviceMock.createSubject).toHaveBeenCalledWith(dto);
      expect(result).toEqual(created);
    });
  });

  describe('updateSubject', () => {
    it('should update subject', async () => {
      const dto = { name: 'Updated' };
      const updated = { id: '1', name: 'Updated' };

      serviceMock.updateSubject.mockResolvedValue(updated);

      const result = await controller.updateSubject('1', dto as any);

      expect(serviceMock.updateSubject).toHaveBeenCalledWith('1', dto);
      expect(result).toEqual(updated);
    });
  });

  describe('deleteSubject', () => {
    it('should delete subject', async () => {
      serviceMock.deleteSubject.mockResolvedValue(undefined);

      const result = await controller.deleteSubject('1');

      expect(serviceMock.deleteSubject).toHaveBeenCalledWith('1');
      expect(result).toBeUndefined();
    });
  });

  describe('getUsersBySubject', () => {
    it('should return users by subject id', async () => {
      const users = [{ id: 'u1', name: 'Ivan' }];
      serviceMock.getUsersBySubject.mockResolvedValue(users);

      const result = await controller.getUsersBySubject('1');

      expect(serviceMock.getUsersBySubject).toHaveBeenCalledWith('1');
      expect(result).toEqual(users);
    });
  });

  describe('countSubjects', () => {
    it('should return subject count', async () => {
      serviceMock.countSubjects.mockResolvedValue(10);

      const result = await controller.countSubjects();

      expect(serviceMock.countSubjects).toHaveBeenCalledWith({});
      expect(result).toBe(10);
    });
  });
});