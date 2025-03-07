import { ArgumentMetadata, HttpException, HttpStatus, Injectable, PipeTransform } from '@nestjs/common';

@Injectable()
export class ValidateUserPipe implements PipeTransform { //Esto es util para transfomar y editar datos, a diferencia del DTO que no puede, tambien envia errores igual que el DTO en caso de especificar
  transform(value: any, metadata: ArgumentMetadata) {
    const ageNumber = parseInt(value.age.toString(), 10)

    if (isNaN(ageNumber)) {
      throw new HttpException('age must be a number', HttpStatus.BAD_REQUEST)
    }
  
    return { ...value, age: ageNumber };
  }
}
