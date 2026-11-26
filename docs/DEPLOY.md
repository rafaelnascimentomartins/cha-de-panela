# Guia de Deploy e Hospedagem

---

## 1. Escolha da Plataforma de Hospedagem

Como o sistema utiliza a rota `/api/upload-local` para gravar a foto do casal e o QR Code Pix no diretório local `public/uploads/`, considere a arquitetura do provedor antes de publicar:

### Opção A: VPS, Servidor Próprio ou Docker (Recomendado para Upload Local)
Em servidores com sistema de arquivos persistente (Ubuntu/Nginx + PM2, Railway com Volume, Render Disk ou Docker com volume mapeado):
1. Mapeie um volume persistente para a pasta `/app/public/uploads` para que as fotos não sejam perdidas ao reiniciar ou atualizar o contêiner.
2. Execute o build e inicie a aplicação:
   ```bash
   npm ci
   npm run build
   npm run start