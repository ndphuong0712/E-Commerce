export class ForeignKeyConstraintError extends Error {
  constructor(message = 'Foreign key constraint') {
    super(message)
    this.name = 'ForeignKeyConstraintError'
  }
}
