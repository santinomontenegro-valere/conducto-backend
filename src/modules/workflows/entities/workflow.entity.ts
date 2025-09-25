import {
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { FoundationModel } from 'src/common/enum/foundation-model';
import { AgentEntity } from 'src/modules/agent/entities/agent.entity';
import { PromptTemplates } from 'src/modules/agent/interfaces/prompt-templates.interface';

import { Workflow } from '../interfaces/workflow.interface';

@Entity('workflows')
export class WorkflowEntity implements Workflow {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string;

  @Column({ nullable: true })
  description?: string;

  @Column({ type: 'varchar', default: FoundationModel.CLAUDE_SONNET })
  foundationModel: FoundationModel;

  @Column('jsonb')
  orchestrationInstructions: Record<string, string>;

  @Column('jsonb')
  agentIds: string[];

  @ManyToMany(() => AgentEntity, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  @JoinTable({
    name: 'workflow_agents',
    joinColumn: { name: 'workflow_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'agent_id', referencedColumnName: 'id' },
  })
  agents?: AgentEntity[];

  @Column('jsonb', { nullable: true })
  promptTemplates?: PromptTemplates;

  @Column({ nullable: true })
  agentId?: string;

  @Column({ nullable: true })
  aliasArn?: string;

  @Column({ nullable: true })
  agentAliasId?: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
