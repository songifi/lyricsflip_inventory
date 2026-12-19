import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  BeforeInsert,
  BeforeUpdate,
} from 'typeorm';
import { IsEmail, IsNotEmpty, IsOptional, MaxLength } from 'class-validator';

export enum CompanyStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

@Entity('companies')
export class Company {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 120 })
  @Index({ unique: true })
  @IsNotEmpty()
  @MaxLength(120)
  name: string;

  @Column({ length: 120, unique: true })
  @IsNotEmpty()
  @MaxLength(120)
  slug: string;

  @Column({ length: 255, nullable: true })
  @IsOptional()
  @IsEmail()
  email?: string | null;

  @Column({ length: 500, nullable: true })
  @IsOptional()
  @MaxLength(500)
  description?: string | null;

  @Column({ type: 'enum', enum: CompanyStatus, default: CompanyStatus.ACTIVE })
  status: CompanyStatus;

  @Column({ type: 'jsonb', nullable: true })
  settings?: Record<string, unknown> | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @BeforeInsert()
  @BeforeUpdate()
  normalize() {
    if (this.name) this.name = this.name.trim();
    if (this.slug) this.slug = this.slug.trim().toLowerCase();
    if (this.email) this.email = this.email.trim().toLowerCase();
  }
}
