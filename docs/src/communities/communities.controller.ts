import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { CommunitiesService } from './communities.service';
import { Community } from './community.type';
import { CreateCommunityDto } from './create-community.dto';

@Controller('communities')
export class CommunitiesController {
  constructor(private readonly communitiesService: CommunitiesService) {}

  @Get()
  findAll(@Query('search') search?: string): Promise<Community[]> {
    return this.communitiesService.findAll(search);
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<Community> {
    return this.communitiesService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateCommunityDto): Promise<Community> {
    return this.communitiesService.create(dto);
  }
}