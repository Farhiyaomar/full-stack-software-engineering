import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Community } from './community.type';
import { CreateCommunityDto } from './create-community.dto';

@Injectable()
export class CommunitiesService {
  // In-memory store: wiped on restart. Replaced by MongoDB next week.
  private communities: Community[] = [];

  // Methods are async on purpose so the controller does not change
  // when the array is swapped for a database.
  async findAll(search?: string): Promise<Community[]> {
    const term = search?.trim().toLowerCase();
    if (!term) return [...this.communities];
    return this.communities.filter((c) => c.name.toLowerCase().includes(term));
  }

  async findOne(id: string): Promise<Community> {
    const community = this.communities.find((c) => c.id === id);
    if (!community) {
      throw new NotFoundException(`Community with id "${id}" not found`);
    }
    return community;
  }

  async create(dto: CreateCommunityDto): Promise<Community> {
    const name = typeof dto?.name === 'string' ? dto.name.trim() : '';
    if (!name) throw new BadRequestException('name is required');

    const type = dto.type ?? 'public';
    if (type !== 'public' && type !== 'private') {
      throw new BadRequestException('type must be "public" or "private"');
    }

    const community: Community = {
      id: randomUUID(),
      name,
      description: dto.description?.trim() ?? '',
      type,
      createdAt: new Date(),
    };
    this.communities.push(community);
    return community;
  }
}