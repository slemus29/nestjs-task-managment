import { Repository } from "typeorm";
import { Task } from "./task.entity";
import { CreateTaskDto } from "./create-task.dto";
import { TaskStatus } from "./task-status.enum";
import { GetTaskFilterDto } from "./dto/get-task.dto";
import { User } from "src/auth/user.entity";
import { Injectable, InternalServerErrorException, Logger } from "@nestjs/common";

@Injectable()
export class TasksRepository extends Repository<Task> {
    // private logger = new Logger('TasksRepository')

    async getTasks(filterDto: GetTaskFilterDto | null, user: User) : Promise<Task[]>{
        const logger = new Logger()

        const query = this.createQueryBuilder('task');

        if(filterDto) {
            const {status, search } = filterDto
            query.where({ user })

            if(status) {
                query.andWhere('task.status = :status', { status })
            }

            if(search) {
                query.andWhere(
                    '(LOWER(task.title) LIKE LOWER(:search) OR LOWER(task.description) LIKE LOWER(:search))',
                    { search: `%${search}%`}
                )
            }
        }

        try{
            const tasks = await query.getMany();
            return tasks
        }catch(error){
            console.log('holiiii')
            logger.error(`Falied to get tasks for user "${user.username}. Filters ${JSON.stringify(filterDto)}"`, error.stack)
            throw new InternalServerErrorException();
        }
        
    }

    async createTask(createTaskDto: CreateTaskDto, user: User): Promise<Task> {
        const { title, description } = createTaskDto;

        console.log("user...",user)

        const task = this.create({
            title,
            description,
            status: TaskStatus.OPEN,
            user
        })

        await this.save(task)

        return task
    }
}

