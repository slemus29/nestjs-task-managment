import { Test } from '@nestjs/testing'
import { TasksService } from './tasks.service'
import { TasksRepository } from './tasks.repository'
import { TaskStatus } from './task-status.enum'
import { NotFoundException } from '@nestjs/common'

describe('TaskService', () => {
    let taskService: TasksService
    let taskRepository

    const mockTaskRepository = () => ({
        getTasks: jest.fn(),
        findOne: jest.fn()
    })

    const mockUser = {
        username: 'Santy',
        id: 'someId',
        password: 'some Password',
        tasks: []
    }

    beforeEach(async() => {
        const module = await Test.createTestingModule({
            providers:[
                TasksService,
                { provide: TasksRepository, useFactory: mockTaskRepository}
            ],

        }).compile()

        taskService = module.get<TasksService>(TasksService)
        taskRepository = module.get(TasksRepository)
    })

    describe("getTasks", ()=> {
        it("calls TaskRepository.getTasks and returns the result", async () => {
            expect(taskRepository.getTasks).not.toHaveBeenCalled()
            taskRepository.getTasks.mockResolvedValue('someValue')
            const result = await taskService.getTasks(null, mockUser)
            expect(taskRepository.getTasks).toHaveBeenCalled()
            expect(result).toBe('someValue')
        })
    })

    describe('getTaskById',() => {
        it('calls TaskRepository.findOne and returns the result', async () => {
            const mockTask = {
                title: 'title',
                description: 'description',
                id: 'id',
                status: TaskStatus.OPEN
            }
            
            taskRepository.findOne.mockResolvedValue(mockTask)
            const result = await taskService.getTaskById('someId', mockUser)
            expect(result).toEqual(mockTask)

        })

        it('calls TaskRepository.findOne and handles an error', () => {
            taskRepository.findOne.mockResolvedValue(null)
            expect(taskService.getTaskById('someId', mockUser)).rejects.toThrow(NotFoundException)
        })
    })

})