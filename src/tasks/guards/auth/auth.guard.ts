import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest() as Request; //esto es para obtener el request.
    console.log(request.url);
    

    console.log(request.url);
    
    if (!request.headers['authorization']) return false; //si voy a los headers y le pongo un autorization no dara error
    // if (request.url === '/guards') return false;

    return true;
  }
}
