import { IsString, IsInt, Min, Max, MinLength } from 'class-validator';

export class CreateTaskDto {
  @IsString()
  @MinLength(10)
  name: string;

  @IsString()
  email: string;
}

export interface example { //se puede utilizar como cualquier interfaz
    name?: string;
}
//pero esto se utilizara a menudo para hacer validaciones de peticiones en nest.
//recordar que hay que instalar algunas dependencias de validations para esto, ir a la web oficial para eso