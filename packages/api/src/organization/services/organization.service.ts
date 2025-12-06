// packages/api/src/organizations/services/organizations.service.ts
import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateOrganizationDto } from '../dto/create-organization.dto';
import { UpdateOrganizationDto } from '../dto/update-organization.dto';
import { Organization } from '../entities/organization.entity';

@Injectable()
export class OrganizationService {
  constructor(
    @InjectRepository(Organization)
    private readonly orgRepo: Repository<Organization>
  ) {}

  /**
   * Creates an organization with a unique name & code.
   * - Name must be unique.
   * - Code is auto-generated from name (unless provided), and also unique.
   *
   * @param dto - incoming org data (name, optional code)
   * @param userId - current user id (for createdBy/lastUpdatedBy)
   */
  async create(dto: CreateOrganizationDto): Promise<Organization> {
    const name = dto.name.trim();

    // 2) Generate base code from name or use provided one
    const baseCode = (
      dto.code?.trim() || this.generateCodeFromName(name)
    ).toUpperCase();

    // 3) Ensure code is unique; if clash, append numeric suffix
    const finalCode = await this.ensureUniqueCode(baseCode);

    // 4) Create & save org
    const org = this.orgRepo.create({
      ...dto,
      code: finalCode,
    });

    try {
      return await this.orgRepo.save(org);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      // Extra safety in case DB uniqueness throws instead of our checks
      if (err?.code === '23505') {
        // Postgres unique_violation
        throw new ConflictException('Organization name or code already exists');
      }
      throw new InternalServerErrorException('Failed to create organization');
    }
  }

  async update(
    code: string,
    dto: UpdateOrganizationDto
  ): Promise<Organization> {
    const existingOrg = this.orgRepo.findOne({ where: { code } });

    if (!existingOrg) {
      throw new ConflictException('Organization does not exist');
    }

    return this.orgRepo.save({
      ...dto,
      code,
    });
  }

  /**
   * Generate a code from the organization name:
   * - Remove non-alphanumeric characters
   * - Uppercase
   * - Truncate to 10 chars
   */
  private generateCodeFromName(name: string): string {
    // Normalize & keep letters/numbers + spaces
    const cleaned = name
      .normalize('NFKD')
      .replace(/[^A-Za-z0-9\s]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleaned) {
      return 'ORG';
    }

    // Use all letters from all words
    const joined = cleaned.replace(/\s+/g, '').toUpperCase(); // ACMEGLOBALLOGISTICSPVTLTD

    const maxLen = 10;
    if (joined.length <= maxLen) {
      return joined;
    }

    const vowels = new Set(['A', 'E', 'I', 'O', 'U']);
    const chars = joined.split('');

    // 1) First pass: keep consonants in order until maxLen
    const consonants: string[] = [];
    const vowelsList: string[] = [];

    for (const ch of chars) {
      if (vowels.has(ch)) vowelsList.push(ch);
      else consonants.push(ch);
    }

    let code = consonants.slice(0, maxLen).join('');

    // 2) If not enough consonants to fill maxLen, pad with vowels
    if (code.length < maxLen) {
      const remaining = maxLen - code.length;
      code += vowelsList.slice(0, remaining).join('');
    }

    // 3) Fallback: if still somehow empty, use ORG
    if (!code) {
      code = 'ORG';
    }

    return code.slice(0, maxLen);
  }

  /**
   * Ensure the organization code is unique.
   * If the baseCode exists, append a numeric suffix (ORG, ORG1, ORG2, ...).
   */
  private async ensureUniqueCode(baseCode: string): Promise<string> {
    const maxLen = 10;
    let code = baseCode.toUpperCase().slice(0, maxLen);
    let suffix = 1;

    // Reserve up to 2 chars for numeric suffix (e.g. CODE1, CODE2, CODE10)
    const baseMaxLen = maxLen - 2;
    const truncatedBase =
      code.length > baseMaxLen ? code.slice(0, baseMaxLen) : code;

    while (true) {
      const existing = await this.orgRepo.findOne({ where: { code } });
      if (!existing) {
        return code;
      }

      code = `${truncatedBase}${suffix}`;

      // Make sure we never exceed 10 chars after suffix
      if (code.length > maxLen) {
        code = code.slice(0, maxLen);
      }

      suffix += 1;
      if (suffix > 99) {
        throw new InternalServerErrorException(
          'Could not generate a unique organization code'
        );
      }
    }
  }

  async findOne(id: string): Promise<Organization> {
    const org = await this.orgRepo.findOne({ where: { id } });
    if (!org) {
      throw new ConflictException('Organization not found');
    }
    return org;
  }

  findAll(): Promise<Organization[]> {
    return this.orgRepo.find({ order: { createdAt: 'DESC' } });
  }
}
