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
import { ActionGroupEntity } from 'src/modules/action_groups/entities/action-group.entity';
import { ActionGroup } from 'src/modules/action_groups/interfaces/action-group.interface';

import { AgentCapability } from '../enum/agent-capability.enum';
import { AgentType } from '../enum/agent-type.enum';
import { Agent } from '../interfaces/agent.interface';
import { PromptTemplates } from '../interfaces/prompt-templates.interface';

@Entity('agents')
export class AgentEntity implements Agent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string;

  @Column()
  description: string;

  @Column({ type: 'varchar', default: AgentType.INLINE })
  type: AgentType;

  @Column({ type: 'varchar', default: FoundationModel.CLAUDE_SONNET })
  foundationModel: FoundationModel;

  @Column('jsonb')
  promptInstructions: Record<string, string>;

  @Column('jsonb', { nullable: true })
  capabilities: AgentCapability[];

  @ManyToMany(() => ActionGroupEntity, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  @JoinTable({
    name: 'agent_action_groups',
    joinColumn: { name: 'agent_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'action_group_id', referencedColumnName: 'id' },
  })
  actionGroups: ActionGroup[];

  @Column('jsonb', { nullable: true })
  actionGroupMapping?: Record<string, string>;

  @Column('jsonb', { nullable: true })
  knowledgeBaseReferences?: string[];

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
