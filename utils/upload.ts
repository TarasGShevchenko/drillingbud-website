// Attachments in the calculation form. Shared by the form and /api/contact.
// Vercel rejects function request bodies over 4.5 MB, so the limit is for all files together.
export const MAX_FILES = 3
export const MAX_FILES_BYTES = 4 * 1024 * 1024

export const ALLOWED_FILE_EXTENSIONS = ['pdf', 'jpg', 'jpeg', 'png', 'webp', 'doc', 'docx']

// For <input accept>
export const FILE_ACCEPT = ALLOWED_FILE_EXTENSIONS.map((ext) => `.${ext}`).join(',')

export type FilesError = '' | 'filesTooMany' | 'filesTooLarge' | 'fileType'

export const getFilesError = (files: { name: string; size: number }[]): FilesError => {
  if (files.length > MAX_FILES) return 'filesTooMany'

  const allowed = files.every((file) => {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
    return ALLOWED_FILE_EXTENSIONS.includes(ext)
  })
  if (!allowed) return 'fileType'

  const total = files.reduce((sum, file) => sum + file.size, 0)
  if (total > MAX_FILES_BYTES) return 'filesTooLarge'

  return ''
}

export const formatFileSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} КБ`
    : `${(bytes / 1024 / 1024).toFixed(1)} МБ`
