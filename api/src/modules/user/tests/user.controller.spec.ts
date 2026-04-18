import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from '../infrastructure';
import { UserService } from '../application';

describe('UserController', () => {
  let controller: UserController;

  const userServiceMock = {
    findAllUsers: jest.fn(),
    getUserById: jest.fn(),
    createUser: jest.fn(),
    updatedUser: jest.fn(),
    deleteUser: jest.fn(),
    assignSubject: jest.fn(),
    assignGrade: jest.fn(),
    assignAbsence: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        {
          provide: UserService,
          useValue: userServiceMock,
        },
      ],
    }).compile();

    controller = module.get<UserController>(UserController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getUsers', () => {
    it('should return all users with pagination', async () => {
      const pagination = { page: 1, limit: 10, search: 'ivan' };
      const response = {
        data: [],
        total: 0,
        limit: 10,
        page: 1,
        nextPage: null,
      };

      userServiceMock.findAllUsers.mockResolvedValue(response);

      const result = await controller.getUsers(pagination as any);

      expect(userServiceMock.findAllUsers).toHaveBeenCalledWith(pagination);
      expect(result).toEqual(response);
    });
  });

  describe('getUser', () => {
    it('should return user by id', async () => {
      const user = { id: '1', name: 'Ivan' };
      userServiceMock.getUserById.mockResolvedValue(user);

      const result = await controller.getUser('1');

      expect(userServiceMock.getUserById).toHaveBeenCalledWith('1');
      expect(result).toEqual(user);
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
      const created = { id: '1', ...dto };

      userServiceMock.createUser.mockResolvedValue(created);

      const result = await controller.createUser(dto as any);

      expect(userServiceMock.createUser).toHaveBeenCalledWith(dto);
      expect(result).toEqual(created);
    });
  });

  describe('updateUser', () => {
    it('should update user', async () => {
      const dto = { name: 'Updated' };
      const updated = { id: '1', name: 'Updated' };

      userServiceMock.updatedUser.mockResolvedValue(updated);

      const result = await controller.updateUser('1', dto as any);

      expect(userServiceMock.updatedUser).toHaveBeenCalledWith('1', dto);
      expect(result).toEqual(updated);
    });
  });

  describe('deleteUser', () => {
    it('should delete user', async () => {
      userServiceMock.deleteUser.mockResolvedValue(undefined);

      const result = await controller.deleteUser('1');

      expect(userServiceMock.deleteUser).toHaveBeenCalledWith('1');
      expect(result).toBeUndefined();
    });
  });

  describe('assignSubject', () => {
    it('should assign subject to user', async () => {
      const body = { subjectId: 'subject-1' };
      userServiceMock.assignSubject.mockResolvedValue(undefined);

      const result = await controller.assignSubject('user-1', body);

      expect(userServiceMock.assignSubject).toHaveBeenCalledWith(
        'user-1',
        'subject-1',
      );
      expect(result).toBeUndefined();
    });
  });

  describe('assignGrade', () => {
    it('should assign grade to user', async () => {
      const body = {
        subjectId: 'subject-1',
        grade: 95,
      };
      userServiceMock.assignGrade.mockResolvedValue(undefined);

      const result = await controller.assignGrade('user-1', body);

      expect(userServiceMock.assignGrade).toHaveBeenCalledWith(
        'user-1',
        95,
        'subject-1',
      );
      expect(result).toBeUndefined();
    });
  });

  describe('assignAbsence', () => {
    it('should assign absence to user', async () => {
      const body = {
        subjectId: 'subject-1',
        reason: 'Sick leave',
      };
      userServiceMock.assignAbsence.mockResolvedValue(undefined);

      const result = await controller.assignAbsence('user-1', body);

      expect(userServiceMock.assignAbsence).toHaveBeenCalledWith(
        'user-1',
        'subject-1',
        'Sick leave',
      );
      expect(result).toBeUndefined();
    });
  });
});