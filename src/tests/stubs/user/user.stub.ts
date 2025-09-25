import { fakerEN as faker } from '@faker-js/faker';

import { AbstractStub } from 'src/common/abstract/abstract.stub';
import { IUserRecord } from 'src/modules/user/interfaces/user.interface';

export class UserStub extends AbstractStub<IUserRecord> {
  generate(): IUserRecord {
    return {
      id: faker.string.uuid(),
      name: faker.string.alpha(),
      email: faker.internet.email(),
      age: faker.number.int(50),
      createdAt: faker.date.past(),
      updatedAt: faker.date.recent(),
    };
  }
}
