export class DuplicateError extends Error {
  constructor(message = 'Duplicate data') {
    super(message)
    this.name = 'DuplicateError'
  }
}
