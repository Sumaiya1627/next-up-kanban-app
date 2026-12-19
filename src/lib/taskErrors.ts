type TaskOperation = 'load' | 'save' | 'move' | 'delete'

const operationMessages: Record<TaskOperation, string> = {
  load: 'Could not load tasks. Please try again.',
  save: 'Could not save the task. Please try again.',
  move: 'Could not update the task. Please try again.',
  delete: 'Could not delete the task. Please try again.',
}

export function getTaskErrorMessage(error: unknown, operation: TaskOperation): string {
  const fields = error !== null && typeof error === 'object'
    ? error as Record<string, unknown>
    : {}
  const code = typeof fields.code === 'string' ? fields.code : ''
  const message = typeof fields.message === 'string' ? fields.message : ''

  if (/jwt expired|invalid jwt/i.test(message)) {
    return 'Your session expired. Sign in again and retry.'
  }
  if (code === '42501') {
    return 'You do not have permission to change this task.'
  }
  if (['22001', '22P02', '23514'].includes(code)) {
    return 'Some task details are invalid or too long. Review them and try again.'
  }

  return operationMessages[operation]
}
