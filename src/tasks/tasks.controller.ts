import { Body, Controller, Get, HttpCode, Param, ParseBoolPipe, ParseIntPipe, Patch, Post, Put, Query, Req, Res, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import { TasksService, User } from './tasks.service';
import { MyTestService } from './myTest.service';
import { Request, Response } from 'express';
import { CreateTaskDto } from './dto/create-task.dto';
import { ValidateUserPipe } from './pipes/validate-user/validate-user.pipe';
import { AuthGuard } from './guards/auth/auth.guard';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

// @Controller('tasks') // si es asi el endpoint base es tasks
@Controller({})
export class TasksController {
    // taskService:TasksService; //injectar servicio, si uso private en el contructor no es necesario poner esto
    // constructor(exampleService: TasksService) {
    //     this.taskService = exampleService;
    // }

    constructor(private exampleService:TasksService, private MyTestService:MyTestService) {}

    @Get() // <- Esto apunta al "/"
    index(@Req() request: Request, @Res() response: Response) { //esto es en caso de querer usar express
        response.status(200).json({
            message: request.url
        })
    }

    @Get('test')
    gettest() {
        return this.exampleService.gettest()
    }
    
    @Get('test/:id') //en vez de param tambien puedo utilizar @Query que es para obtener por ejemplo ?data='adas'
    gettingQuery(@Param('id') id: string) { //aun si tenemos las demas url si uso Query o cualquier otro y mando un query, el request apuntara a este
        return this.exampleService.getTask(Number(id))
    }

    @Post('test') //@usePipes se usa en caso de querer validar cosas con un interface etc. pero generalmente se usa el DTO, 
    // @UsePipes(new ValidationPipe()) //tambien si quiero usar una validacion globar puedo quitar el decorador de @usepipes y ir a main.ts(ver) y poner un @globalUsePipes
    test(@Body() tasks: CreateTaskDto) { 
        return this.exampleService.createTask(tasks)
    }

    @Get('notfound')
    @HttpCode(404) //COMO SU nombre lo indica, para especificar el code de salida
    notFound() { 
        return 'error 404'
    }


///////////////////////////////////////////
    // USO DE PIPES
    @Get('ticket/:num')
    getNumber(@Param('num', ParseIntPipe) num: number) { // USo ParseIntPipe para decirle que el valor se tranformara en INT
        return num+5; //Igual podria usar un Number() aqui pero seria mas tedioso en caso de tener varias variables
    }

    @Get('active/:status')
    isUserInactive(@Param('status', ParseBoolPipe) status: boolean) { // ParseBoolPipe lo convierte en boolean
        console.log(typeof status+' type');
        return status;
    }

    //crear pipe personalizado, usamos nest g pipe /ruta/nombre - ValidateUserPipe
    @Get('greet')
    greet(@Query(ValidateUserPipe) query: {name: string, age: number}) {
        return `Hello ${query.name}, your are ${query.age} years old`;
    }

///////////////////////////////////////////
//USO DE GUARDS
//lo creamos usando nest generate guard /root/name
    @Get('guards')
    @UseGuards(AuthGuard) //usamos el archivo creado en guards
    guards(@Query(ValidateUserPipe) query: {name: string, age: number}) {
        return `Hello ${query.name}, your are ${query.age} years old`;
    }

////////////////////////////////////////////
//MIDDLEWARES
// nest g middleware ruta/nombre


//USAR PRISMA PARA OBTENER
    @ApiTags('users') //para swagger y agrupar todo en un solo sitio
    @ApiOperation({summary: 'Get all users'}) //pone una descripcion en la documentacion
    @Get('/prisma-user')
    prismaUser() {
        return this.MyTestService.getUsers();
    }

    @ApiTags('users')
    @Post('/prisma-user')
    prismaCreateUser(@Body() Request: CreateTaskDto ) {
        return this.MyTestService.createUsers(Request);
    }
////////////////////////////////////////////
    @Get('/user')
    user(): User {
        // const valorInjectable = this.exampleService.example();
        return {
            name: 'abiezer',
            age: 18
        };
    }

    @Post('/store')
    store() {
        return 'guardando';
    }

    @Put('/update')
    update() {
        return 'actualizando';
    }

    @Patch('/update') // path es para actualizar un solo valor o varios de un objeto por ejemplo
    parcial() {
        return 'actualizando';
    }

}
