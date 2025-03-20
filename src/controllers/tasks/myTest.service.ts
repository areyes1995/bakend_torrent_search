import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { PrismaService } from 'src/services/prisma/prisma.service';


@Injectable()
export class MyTestService {
    constructor(private prisma: PrismaService) {}
    
    getUsers() {
        return this.prisma.user.findMany();
    }

    createUsers(user: CreateTaskDto) {
        return this.prisma.user.create({
            data: user
        });
    }
}