import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, any> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((response: any) => {
        const isArray = Array.isArray(response);
        const message = response?.message ?? 'Request successful';

        // Jika response adalah array, data adalah array itu sendiri.
        // Jika bukan, kita spread propertinya.
        // Kita juga hapus 'message' dari data jika ada, karena sudah di level atas.
        let data = response;
        if (!isArray && typeof response === 'object' && response !== null) {
          const { message, ...rest } = response;
          data = rest;
        }

        return {
          success: true,
          message,
          data: isArray ? response : data,
        };
      }),
    );
  }
}
