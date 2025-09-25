import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { ToolType } from '../enum/tool-type.enum';
import { Tool } from '../interfaces/tool.interface';

@Entity({ name: 'tools' })
export class ToolEntity implements Tool {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'varchar', default: ToolType.LAMBDA })
  type: ToolType;

  @Column({ nullable: true })
  openApiSpecUrl?: string;

  @Column({ nullable: true })
  lambdaArn?: string;

  @CreateDateColumn()
  createdAt: Date;
}
