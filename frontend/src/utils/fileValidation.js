export const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
];

export const ALLOWED_EXTENSIONS_LABEL = 'PDF, JPG, PNG';

/**
 * Validates file type and size against configured portal limits.
 */
export function validateUploadFile(file, maxMb = 5) {
  if (!file) {
    return { valid: false, error: 'Please select a file.' };
  }

  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: `Unsupported file type. Only ${ALLOWED_EXTENSIONS_LABEL} files are allowed.`,
    };
  }

  const maxBytes = maxMb * 1024 * 1024;
  if (file.size > maxBytes) {
    return {
      valid: false,
      error: `File exceeds the ${maxMb} MB maximum size limit.`,
    };
  }

  const sizeLabel =
    file.size >= 1024 * 1024
      ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
      : `${Math.max(1, Math.round(file.size / 1024))} KB`;

  return {
    valid: true,
    fileName: file.name,
    size: sizeLabel,
    mimeType: file.type,
  };
}

/**
 * Exports tabular array rows into a downloadable CSV file on the client.
 */
export function downloadCsvReport(filename, headers, rows) {
  const escapeCell = (val) => {
    const str = String(val ?? '');
    return `"${str.replace(/"/g, '""')}"`;
  };
  const csvLines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ];
  const blob = new Blob([csvLines.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
