import * as XLSX from 'xlsx';

/**
 * Composable pour exporter des données en Excel
 * @param fileName - Nom du fichier (sans extension .xlsx)
 */
export function useExportExcel() {
  /**
   * Exporte un tableau de données en fichier Excel
   */
  const exportData = (data: any[], fileName: string, sheetName: string = 'Données') => {
    if (data.length === 0) return;

    const ws = XLSX.utils.json_to_sheet(data);
    
    // Auto-ajuster les largeurs de colonnes
    const colWidths = Object.keys(data[0]).map(key => ({
      wch: Math.min(Math.max(key.length + 2, 12), 50)
    }));
    ws['!cols'] = colWidths;

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    XLSX.writeFile(wb, `${fileName}.xlsx`);
  };

  return {
    exportData,
  };
}
