import { randomUUID } from 'crypto'
import path from 'path'

const generateRandomFileName = (fileName: string) => {
  return randomUUID() + path.extname(fileName)
}

export default generateRandomFileName
