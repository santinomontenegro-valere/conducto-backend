import 'reflect-metadata';

import { TestBed } from '@automock/jest';

import { ConductoNotFoundException } from 'src/common/exceptions/custom.exception';
import { PaginationParams } from 'src/common/pagination/pagination.params';
import { PaginationModel } from 'src/common/pagination/paginaton.model';
import {
  IUserRepository,
  UserRepositoryToken,
} from 'src/modules/user/interfaces/user.repository.interface';
import { UserService } from 'src/modules/user/providers/user.service';
import { CreateUserDto } from 'src/modules/user/dtos/create-user.dto';
import { UserStub } from 'src/tests/stubs/user/user.stub';
import { UpdateUserDto } from 'src/modules/user/dtos/update-user.dto';

describe('UserService', () => {
  let service: UserService;
  let userRepository: jest.Mocked<IUserRepository>;

  beforeAll(() => {
    const { unit, unitRef } = TestBed.create(UserService).compile();
    service = unit;
    userRepository = unitRef.get(UserRepositoryToken);
  });

  describe('create', () => {
    it('should create and return a user record', async () => {
      // Arrange
      const createUserDto: CreateUserDto = {
        name: 'John Doe',
        email: 'john@example.com',
      };
      const userRecord = new UserStub().generateStubAndOverWrite({
        id: '1',
        ...createUserDto,
      });
      userRepository.create.mockResolvedValueOnce(userRecord);

      // Act
      const result = await service.create(createUserDto);

      // Assert
      expect(result).toMatchObject(userRecord);
      expect(userRepository.create).toHaveBeenCalledWith(createUserDto);
    });
  });

  describe('listAll', () => {
    it('should return a paginated list of users', async () => {
      // Arrange
      const params = new PaginationParams();
      const userRecord = new UserStub().generateStubAndOverWrite({ id: '1' });
      const users = [userRecord];
      const total = 1;
      userRepository.findManyAndCount.mockResolvedValueOnce([users, total]);

      // Act
      const result = await service.listAll(params);

      // Assert
      expect(result).toBeInstanceOf(PaginationModel);
      expect(result.items).toEqual(users);
      expect(result.meta.itemCount).toBe(total);
      expect(userRepository.findManyAndCount).toHaveBeenCalledWith(params);
    });
  });

  describe('findOne', () => {
    it('should return a user record when the user exists', async () => {
      // Arrange
      const id = '1';
      const userRecord = new UserStub().generateStubAndOverWrite({ id });
      userRepository.findById.mockResolvedValueOnce(userRecord);

      // Act
      const result = await service.findOne(id);

      // Assert
      expect(result).toMatchObject(userRecord);
      expect(userRepository.findById).toHaveBeenCalledWith(id);
    });

    it('should throw ConductoNotFoundException when the user does not exist', async () => {
      // Arrange
      const id = '1';
      userRepository.findById.mockResolvedValueOnce(null);

      // Act & Assert
      await expect(service.findOne(id)).rejects.toThrow(
        ConductoNotFoundException,
      );
      expect(userRepository.findById).toHaveBeenCalledWith(id);
    });
  });

  describe('checkExistanceOrFail', () => {
    it('should not throw when the user exists', async () => {
      // Arrange
      const id = '1';
      userRepository.existsById.mockResolvedValueOnce(true);

      // Act & Assert
      await expect(service.checkExistanceOrFail(id)).resolves.toBeUndefined();
      expect(userRepository.existsById).toHaveBeenCalledWith(id);
    });

    it('should throw ConductoNotFoundException when the user does not exist', async () => {
      // Arrange
      const id = '1';
      userRepository.existsById.mockResolvedValueOnce(false);

      // Act & Assert
      await expect(service.checkExistanceOrFail(id)).rejects.toThrow(
        ConductoNotFoundException,
      );
      expect(userRepository.existsById).toHaveBeenCalledWith(id);
    });
  });

  describe('update', () => {
    it('should update and return the user record when the user exists', async () => {
      // Arrange
      const id = '1';
      const updateUserDto: UpdateUserDto = { name: 'Updated Name' };
      const existingUser = new UserStub().generateStubAndOverWrite({ id });
      const updatedUser = new UserStub().generateStubAndOverWrite({
        id,
        ...updateUserDto,
      });
      userRepository.findById.mockResolvedValueOnce(existingUser);
      userRepository.save.mockResolvedValueOnce(updatedUser);

      // Act
      const result = await service.update(id, updateUserDto);

      // Assert
      expect(result).toMatchObject(updatedUser);
      expect(userRepository.findById).toHaveBeenCalledWith(id);
      expect(userRepository.save).toHaveBeenCalledWith({
        ...existingUser,
        ...updateUserDto,
      });
    });

    it('should throw ConductoNotFoundException when the user does not exist', async () => {
      // Arrange
      const id = '1';
      const updateUserDto: UpdateUserDto = { name: 'Updated Name' };
      userRepository.findById.mockResolvedValueOnce(null);

      // Act & Assert
      await expect(service.update(id, updateUserDto)).rejects.toThrow(
        ConductoNotFoundException,
      );
      expect(userRepository.findById).toHaveBeenCalledWith(id);
    });
  });

  describe('remove', () => {
    it('should delete the user when the user exists', async () => {
      // Arrange
      const id = '1';
      userRepository.existsById.mockResolvedValueOnce(true);
      userRepository.deleteById.mockResolvedValueOnce(undefined);

      // Act
      await service.remove(id);

      // Assert
      expect(userRepository.existsById).toHaveBeenCalledWith(id);
      expect(userRepository.deleteById).toHaveBeenCalledWith(id);
    });

    it('should throw ConductoNotFoundException when the user does not exist', async () => {
      // Arrange
      const id = '1';
      userRepository.existsById.mockResolvedValueOnce(false);

      // Act & Assert
      await expect(service.remove(id)).rejects.toThrow(
        ConductoNotFoundException,
      );
      expect(userRepository.existsById).toHaveBeenCalledWith(id);
    });
  });
});
