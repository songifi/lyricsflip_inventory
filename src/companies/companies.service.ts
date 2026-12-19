import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { Company, CompanyStatus } from './entities/company.entity';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { RegisterCompanyDto } from './dto/register-company.dto';
import { UpdateCompanySettingsDto } from './dto/update-company-settings.dto';

@Injectable()
export class CompaniesService {
  constructor(
    @InjectRepository(Company)
    private readonly repo: Repository<Company>,
  ) {}

  async create(dto: CreateCompanyDto): Promise<Company> {
    await this.ensureUnique(dto.name, dto.slug, dto.email);
    const entity = this.repo.create({
      ...dto,
      status: dto.status ?? CompanyStatus.ACTIVE,
      settings: dto.settings ?? {},
    });
    return this.repo.save(entity);
  }

  async register(dto: RegisterCompanyDto): Promise<Company> {
    return this.create({ ...dto, status: CompanyStatus.ACTIVE });
  }

  async findAll(): Promise<Company[]> {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<Company> {
    const company = await this.repo.findOne({ where: { id } });
    if (!company) throw new NotFoundException('Company not found');
    return company;
  }

  async update(id: string, dto: UpdateCompanyDto): Promise<Company> {
    const company = await this.findOne(id);
    await this.ensureUnique(dto.name, dto.slug, dto.email, id);
    Object.assign(company, dto);
    return this.repo.save(company);
  }

  async remove(id: string): Promise<void> {
    const company = await this.findOne(id);
    await this.repo.remove(company);
  }

  async getSettings(id: string): Promise<Record<string, unknown>> {
    const company = await this.findOne(id);
    return (company.settings ?? {}) as Record<string, unknown>;
  }

  async updateSettings(
    id: string,
    dto: UpdateCompanySettingsDto,
  ): Promise<Record<string, unknown>> {
    const company = await this.findOne(id);
    company.settings = { ...(company.settings ?? {}), ...(dto.settings ?? {}) };
    await this.repo.save(company);
    return (company.settings ?? {}) as Record<string, unknown>;
  }

  async setStatus(id: string, status: CompanyStatus): Promise<Company> {
    if (!Object.values(CompanyStatus).includes(status)) {
      throw new BadRequestException('Invalid company status');
    }
    const company = await this.findOne(id);
    company.status = status;
    return this.repo.save(company);
  }

  private async ensureUnique(
    name?: string,
    slug?: string,
    email?: string,
    excludeId?: string,
  ): Promise<void> {
    if (name) {
      const existing = await this.repo.findOne({
        where: { name: name.trim(), ...(excludeId ? { id: Not(excludeId) } : {}) },
      });
      if (existing) throw new ConflictException('Company name already exists');
    }
    if (slug) {
      const existing = await this.repo.findOne({
        where: { slug: slug.trim().toLowerCase(), ...(excludeId ? { id: Not(excludeId) } : {}) },
      });
      if (existing) throw new ConflictException('Company slug already exists');
    }
    if (email) {
      const existing = await this.repo.findOne({
        where: { email: email.trim().toLowerCase(), ...(excludeId ? { id: Not(excludeId) } : {}) },
      });
      if (existing) throw new ConflictException('Company email already exists');
    }
  }
}
