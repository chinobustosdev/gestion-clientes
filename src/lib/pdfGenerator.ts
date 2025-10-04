import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Client } from '../types/client';

export const generateReceiptPDF = async (client: Client): Promise<void> => {
  const evento = client.eventos?.[0];
  if (!evento) {
    throw new Error('No se encontró información del evento para este cliente');
  }

  // Crear elemento HTML temporal para el recibo
  const receiptElement = document.createElement('div');
  receiptElement.style.cssText = `
    width: 400px;
    padding: 30px;
    font-family: Arial, sans-serif;
    background: white;
    position: absolute;
    left: -9999px;
    top: 0;
  `;
  
  receiptElement.innerHTML = `
    <div style="text-align: center; margin-bottom: 30px;">
      <h1 style="color: #3B82F6; margin: 0; font-size: 24px;">RECIBO DE PAGO</h1>
      <div style="height: 2px; background: #3B82F6; margin: 10px 0;"></div>
    </div>
    
    <div style="margin-bottom: 20px;">
      <p style="margin: 8px 0;"><strong>Cliente:</strong> ${client.nombre_apellido}</p>
      <p style="margin: 8px 0;"><strong>DNI:</strong> ${client.dni}</p>
      <p style="margin: 8px 0;"><strong>Teléfono:</strong> ${client.telefono}</p>
      <p style="margin: 8px 0;"><strong>Tipo de Evento:</strong> ${
        evento.tipo_evento === 'casamiento' ? 'Casamiento' : 
        evento.tipo_evento === 'fiesta_15' ? 'Fiesta de 15' : 
        evento.tipo_evento === 'cumpleanos' ? 'Cumpleaños' : 
        evento.tipo_evento === 'fiesta_egresados' ? 'Fiesta de Egresados' : 
        evento.tipo_evento === 'otro' ? 'Otro' : 'Sin especificar'
      }</p>
      <p style="margin: 8px 0;"><strong>Fecha del Evento:</strong> ${new Date(evento.fecha_evento).toLocaleDateString('es-ES')}</p>
    </div>
    
    <div style="background: #F3F4F6; padding: 15px; border-radius: 8px; margin: 20px 0;">
      <p style="margin: 0; font-size: 18px;"><strong>Monto Abonado: $${evento.monto_pago.toLocaleString('es-ES')}</strong></p>
    </div>
    
    <div style="margin-top: 30px; font-size: 12px; color: #6B7280;">
      <p style="margin: 4px 0;">Fecha de emisión: ${new Date().toLocaleDateString('es-ES')}</p>
      <p style="margin: 4px 0;">ID de transacción: ${client.id}</p>
    </div>
  `;
  
  document.body.appendChild(receiptElement);
  
  try {
    const canvas = await html2canvas(receiptElement);
    const imgData = canvas.toDataURL('image/png');
    
    const pdf = new jsPDF();
    const imgWidth = 190;
    const pageHeight = pdf.internal.pageSize.height;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;
    
    let position = 10;
    
    pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
    
    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }
    
    pdf.save(`recibo_${client.dni}_${Date.now()}.pdf`);
  } finally {
    document.body.removeChild(receiptElement);
  }
};