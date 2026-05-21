import { CreateOrderSchema, FindOrderListSchema } from '@module/order/order.schema'
import { createZodDto } from 'nestjs-zod'

export class CreateOrderDto extends createZodDto(CreateOrderSchema) {}
export class FindOrderListDto extends createZodDto(FindOrderListSchema) {}
