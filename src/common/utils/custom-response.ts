import { PaginationType } from '@common/dto/pagination.dto'

const customResponse = (data: unknown, pagination?: PaginationType) => {
  return { data, pagination }
}

export default customResponse
