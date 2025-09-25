import {
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { ToolEntity } from 'src/modules/tools/entities/tool.entity';
import { Tool } from 'src/modules/tools/interfaces/tool.interface';

import { ActionGroup } from '../interfaces/action-group.interface';
import { FunctionSchema } from '../interfaces/function-schema.interface';

@Entity({ name: 'action_groups' })
export class ActionGroupEntity implements ActionGroup {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  actionGroupName: string;

  @Column({ nullable: true })
  description?: string;

  @Column({ type: 'jsonb' })
  functionSchema?: FunctionSchema;

  @ManyToMany(() => ToolEntity, { cascade: true, onDelete: 'CASCADE' })
  @JoinTable({
    name: 'action_group_tools',
    joinColumn: { name: 'actionGroupId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'toolId', referencedColumnName: 'id' },
  })
  tools?: Tool[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
