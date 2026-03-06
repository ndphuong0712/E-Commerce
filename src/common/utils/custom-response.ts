import { Pagination } from '@common/type/pagination.type'

const customResponse = (data: unknown, pagination?: Pagination) => {
  return { data, pagination }
}

export default customResponse
