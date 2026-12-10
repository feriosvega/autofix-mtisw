import Button from "@mui/material/Button";
import FileDownloadRoundedIcon from "@mui/icons-material/FileDownloadRounded";
import PrintRoundedIcon from "@mui/icons-material/PrintRounded";

export default function ReportActions({ onExport, disabled }) {
  return (
    <>
      <Button variant="outlined" startIcon={<FileDownloadRoundedIcon />} onClick={onExport} disabled={disabled}>Exportar CSV</Button>
      <Button variant="outlined" startIcon={<PrintRoundedIcon />} onClick={() => window.print()} disabled={disabled}>Imprimir</Button>
    </>
  );
}
