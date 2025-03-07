import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';

export interface User { 
    name: string;
    age: number
}

@Injectable()
export class TasksService {
    private storeTasks: any[] = []
    
    example() {
        return {task: 1, task2: 2}
    }
    
    createTask(task: CreateTaskDto) {
        this.storeTasks.push({
            ...task,
            id: this.storeTasks.length+1,
        })
        return task;
    }
    
    getTask(id: number) {
        const taskfound = this.storeTasks.find(item => item.id === id);

        if (!taskfound) {
            return new NotFoundException('La tarea no fue encontrada');
        }
    }
    
    gettest() {
        return this.storeTasks;
    }
}